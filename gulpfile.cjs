// Core Modules
const { spawn, spawnSync } = require('child_process');
const { existsSync, readdirSync, readFileSync } = require('fs');
const { extname, join, relative } = require('path');
const { parseArgs } = require('util');

// NPM Modules
const gulp = require('gulp');
const ts = require('typescript');

/** What pre-flight runs: each package, then each app, with its checks in order. Packages come first because the apps
 * depend on them. A workspace only lists the scripts its `package.json` has, so add a script here when you add one
 * there. Packages with no scripts are left out. */
const workspaces = [
    { checks: ['audit', 'typecheck', 'build'], name: 'jest-config' },
    { checks: ['audit', 'typecheck', 'test:unit', 'build'], name: 'utils' },
    { checks: ['audit', 'typecheck', 'test:unit', 'build'], name: 'a11y-testing' },
    { checks: ['audit', 'typecheck', 'test:unit', 'build'], name: 'branding-config' },
    {
        checks: ['audit', 'format', 'lint', 'typecheck', 'test:unit', 'test:e2e', 'test:integration', 'build'],
        name: 'api'
    },
    {
        checks: [
            'audit',
            'format',
            'lint',
            'typecheck',
            'test:unit',
            'test:e2e',
            'test:integration',
            'test:a11y',
            'build'
        ],
        name: 'portal'
    },
    { checks: ['audit', 'lint', 'typecheck', 'test:a11y', 'build'], name: 'web' },
    { checks: ['audit', 'format', 'typecheck', 'build'], name: 'docs' }
];

/** Fails when one of a Next.js app's prerendered pages carries an executable inline script, which the policy's
 * `script-src 'self'` would block, leaving the page unable to start. Each app's `postbuild` runs it, so every build is
 * checked. */
['portal', 'web'].forEach((app) =>
    gulp.task(`${app}:inline-scripts`, async () => {
        /** `<script>` types the browser reads as data and never runs, so a Content-Security-Policy doesn't apply to them. */
        const dataScriptTypes = ['application/json', 'application/ld+json'];

        /** Whether a `<script>` with these attributes runs code written into the page itself. */
        const isExecutableInline = (attributes) => {
            const type = /\stype="([^"]*)"/i.exec(attributes)?.[1];

            return !/\ssrc=/i.test(attributes) && !dataScriptTypes.includes(type);
        };

        const pagesDirectory = join(__dirname, 'apps', app, process.env.NEXT_DIST_DIR || '.next', 'server', 'pages');
        const pages = readdirSync(pagesDirectory, { recursive: true })
            .filter((file) => file.endsWith('.html'))
            .map((file) => join(pagesDirectory, file));

        if (!pages.length) {
            throw new Error(`No prerendered pages in ${pagesDirectory}, so nothing was checked.`);
        }

        const failures = pages.filter((page) =>
            [...readFileSync(page, 'utf8').matchAll(/<script\b([^>]*)>/gi)].some(([, attributes]) =>
                isExecutableInline(attributes)
            )
        );

        if (failures.length) {
            const list = failures.map((page) => `  ${relative(pagesDirectory, page)}`).join('\n');

            throw new Error(
                `${failures.length} of ${pages.length} pages have an executable inline script, which script-src ` +
                    `'self' blocks:\n${list}\nSee experimental.turbopackSharedRuntime in next.config.js.`
            );
        }

        console.log(`${app}: ${pages.length} pages, no executable inline scripts.`);
    })
);

/** Compares each app's environment variables across its code, the shared types and its `.env.example` file, the file
 * `dotenv-safe` checks against. An app's example file must list every variable typed for that app, and every shared
 * variable the app's code uses. A variable the code uses must be typed. Fails with every mismatch it finds. */
gulp.task('env:check', async () => {
    /** The apps whose environment variables the `env:check` task compares. */
    const envApps = ['api', 'portal', 'web'];

    /** Where the shared environment types live. Each app's `tsconfig.json` includes its own file and `global.d.ts`. */
    const envTypesDirectory = join(__dirname, 'packages', 'typescript-config', 'src');

    /** Variables the tooling sets, such as the Next.js build directory the test servers choose and the runtime Next
     * reports to its startup hook. They need no type and the example file doesn't list them. */
    const toolingVariables = ['NEXT_DIST_DIR', 'NEXT_RUNTIME', 'NODE_ENV'];

    /** File types the check reads for `process.env` usage. */
    const codeExtensions = ['.cjs', '.js', '.jsx', '.mjs', '.ts', '.tsx'];

    /** Lists the code files in an app: everything under `src`, plus the config files in the app's root. Tests and build
     * output are left out. */
    const listAppCode = (app) => {
        const appDirectory = join(__dirname, 'apps', app);
        const rootFiles = readdirSync(appDirectory, { withFileTypes: true })
            .filter(
                (entry) =>
                    entry.isFile() && codeExtensions.includes(extname(entry.name)) && !entry.name.endsWith('.d.ts')
            )
            .map((entry) => join(appDirectory, entry.name));
        const sourceFiles = readdirSync(join(appDirectory, 'src'), { recursive: true })
            .filter((file) => codeExtensions.includes(extname(file)))
            .map((file) => join(appDirectory, 'src', file));

        return [...rootFiles, ...sourceFiles];
    };

    /** Reads the variable names declared on `ProcessEnv` in a type file. */
    const readTypedVariables = (file) => {
        const names = [];
        const visit = (node) => {
            if (ts.isInterfaceDeclaration(node) && node.name.text === 'ProcessEnv') {
                node.members.forEach((member) => names.push(member.name.text));
            }
            ts.forEachChild(node, visit);
        };

        visit(ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true));

        return names;
    };

    /** The NestJS `ConfigService` methods that read an environment variable by name. */
    const configServiceMethods = ['get', 'getOrThrow'];

    /** Reads the variable names an app's code uses, through `process.env` or a `ConfigService` such as
     * `configService.get('NAME')`. Also lists the files that read them in a way the check can't follow, such as
     * `process.env[name]`, a spread or a `ConfigService` call with a computed name. */
    const readUsedVariables = (app) => {
        const dynamic = [];
        const names = new Set();

        listAppCode(app).forEach((file) => {
            const sourceFile = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
            const visit = (node) => {
                if (ts.isPropertyAccessExpression(node) && node.getText() === 'process.env') {
                    const { parent } = node;

                    if (ts.isPropertyAccessExpression(parent) && parent.expression === node) {
                        names.add(parent.name.text);
                    } else if (
                        ts.isElementAccessExpression(parent) &&
                        parent.expression === node &&
                        ts.isStringLiteralLike(parent.argumentExpression)
                    ) {
                        names.add(parent.argumentExpression.text);
                    } else if (ts.isVariableDeclaration(parent) && ts.isObjectBindingPattern(parent.name)) {
                        parent.name.elements.forEach((element) =>
                            names.add((element.propertyName ?? element.name).getText())
                        );
                    } else {
                        dynamic.push(relative(__dirname, file));
                    }
                }
                if (
                    ts.isCallExpression(node) &&
                    ts.isPropertyAccessExpression(node.expression) &&
                    configServiceMethods.includes(node.expression.name.text) &&
                    /config/i.test(node.expression.expression.getText())
                ) {
                    const [key] = node.arguments;

                    if (key && ts.isStringLiteralLike(key)) {
                        names.add(key.text);
                    } else {
                        dynamic.push(relative(__dirname, file));
                    }
                }
                ts.forEachChild(node, visit);
            };

            visit(sourceFile);
        });

        return { dynamic: [...new Set(dynamic)], names };
    };

    /** Reads the variable names in an `.env.example` file, ignoring comments and blank lines. */
    const readExampleVariables = (file) =>
        readFileSync(file, 'utf8')
            .split('\n')
            .map((line) => /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line)?.[1])
            .filter(Boolean);

    const globalTyped = readTypedVariables(join(envTypesDirectory, 'global.d.ts'));
    const problems = [];

    envApps.forEach((app) => {
        const exampleFile = join(__dirname, 'apps', app, '.env.example');
        const appTyped = readTypedVariables(join(envTypesDirectory, `${app}.d.ts`));
        const typed = new Set([...globalTyped, ...appTyped]);
        const { dynamic, names: used } = readUsedVariables(app);

        if (!existsSync(exampleFile)) {
            problems.push(`${app}: apps/${app}/.env.example doesn't exist.`);

            return;
        }

        const example = new Set(readExampleVariables(exampleFile));
        const required = new Set([...appTyped, ...globalTyped.filter((name) => used.has(name))]);
        toolingVariables.forEach((name) => required.delete(name));

        const report = (names, message) => {
            if (names.length) {
                problems.push(
                    `${app}: ${message}\n${names
                        .sort()
                        .map((name) => `    ${name}`)
                        .join('\n')}`
                );
            }
        };

        report(
            [...used].filter((name) => !typed.has(name) && !toolingVariables.includes(name)),
            `used in code but not typed in packages/typescript-config/src:`
        );
        report(
            [...required].filter((name) => !example.has(name)),
            `typed or used, but missing from apps/${app}/.env.example:`
        );
        report(
            [...example].filter((name) => !typed.has(name)),
            `in apps/${app}/.env.example but not typed in packages/typescript-config/src:`
        );

        if (dynamic.length) {
            console.log(
                `${app}: can't follow process.env in ${dynamic.join(', ')}, so variables read there aren't checked.`
            );
        }
    });

    if (problems.length) {
        throw new Error(`Environment variables don't match:\n${problems.join('\n')}`);
    }

    console.log(`${envApps.join(', ')}: code, types and .env.example files match.`);
});

/** Moves a self-hosted install to a newer release without touching what the operator has changed. It reads the
 * release tags from `origin`, finds the release the checkout is on, and lists every file the operator has edited,
 * added or removed since then, whether committed or not. If there are any, it stops and changes nothing.
 *
 * It is a dry run unless `--prod-run` is passed, and `--release <version>` picks the release to move to (the newest
 * by default). Files Git ignores, such as `.env.*`, are never touched. The database is not touched either. */
gulp.task('upgrade-version', async () => {
    /** The tags that mark a release, such as `v0.2.0`. Pre-release tags don't match. */
    const releaseTag = /^v(\d+)\.(\d+)\.(\d+)$/;

    const { values } = parseArgs({
        allowPositionals: true,
        args: process.argv.slice(2),
        options: {
            'dry-run': { type: 'boolean' },
            'prod-run': { type: 'boolean' },
            'release': { type: 'string' }
        }
    });

    if (values['dry-run'] && values['prod-run']) {
        throw new Error(
            "--dry-run and --prod-run can't be used together. A dry run is the default; --prod-run applies the update."
        );
    }

    /** Runs a Git command in the checkout and answers what it printed.
     * @throws Error with Git's message when the command fails. */
    const git = (...args) => {
        const result = spawnSync('git', args, { cwd: __dirname, encoding: 'utf8' });

        if (result.status !== 0) {
            throw new Error(`git ${args.join(' ')} failed:\n${(result.stderr || result.error?.message || '').trim()}`);
        }

        return result.stdout.replace(/\n+$/, '');
    };

    /** The numbers in a release tag. */
    const versionOf = (tag) => releaseTag.exec(tag).slice(1).map(Number);

    /** Orders two release tags, oldest first. */
    const compareReleases = (a, b) => {
        const [left, right] = [versionOf(a), versionOf(b)];

        return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
    };

    /** The release tags in a list of tags, oldest first. */
    const releasesIn = (output) =>
        output
            .split('\n')
            .filter((tag) => releaseTag.test(tag))
            .sort(compareReleases);

    /** Describes a path the operator changed, for the list printed when the update stops. */
    const describe = (kind, path) => `    ${kind.padEnd(7)} ${path}`;

    /** Turns a `git diff --name-status` line, such as `M<tab>path`, into a description. */
    const describeDiff = (line) => {
        const [code, path] = line.split('\t');

        return describe(code === 'A' ? 'added' : code === 'D' ? 'removed' : 'edited', path);
    };

    /** Turns a `git status --porcelain` line, such as ` M path` or `?? path`, into a description. */
    const describeStatus = (line) => {
        const code = line.slice(0, 2);
        const path = line.slice(3);

        if (code.includes('D')) {
            return describe('removed', path);
        }

        return describe(code === '??' || code.includes('A') ? 'added' : 'edited', path);
    };

    /** Prints a short, readable line for a release: its tag and the start of its commit ID. */
    const label = (ref) => `${ref} (${git('rev-parse', '--short', ref)})`;

    if (git('rev-parse', '--is-inside-work-tree') !== 'true') {
        throw new Error("This folder is not a Git checkout, so it can't be upgraded from release tags.");
    }

    git('remote', 'get-url', 'origin');
    git('fetch', '--tags', 'origin');

    const releases = releasesIn(git('tag', '--list', 'v*'));
    const installed = releasesIn(git('tag', '--list', 'v*', '--merged', 'HEAD')).pop();

    if (!installed) {
        throw new Error(
            'This checkout is not on any release. Check out a release tag, such as v0.2.0, and run it again.'
        );
    }

    const requested = values.release === undefined ? undefined : `v${values.release.replace(/^v/, '')}`;

    if (requested !== undefined && !releaseTag.test(requested)) {
        throw new Error(`"${values.release}" is not a release version. Use the form 0.3.0.`);
    }

    const target = requested ?? releases[releases.length - 1];

    if (!releases.includes(target)) {
        throw new Error(`There is no release ${target}. The newest is ${releases[releases.length - 1]}.`);
    }

    if (compareReleases(target, installed) === 0) {
        console.log(`This checkout is already on ${installed}.`);

        return;
    }

    if (compareReleases(target, installed) < 0) {
        throw new Error(`${target} is older than ${installed}, and going back is not supported.`);
    }

    const committed = git('diff', '--name-status', '--no-renames', installed, 'HEAD').split('\n').filter(Boolean);
    const uncommitted = git('status', '--porcelain=v1', '--untracked-files=all', '--no-renames')
        .split('\n')
        .filter(Boolean);

    if (committed.length || uncommitted.length) {
        const sections = [
            committed.length && `  Committed since ${installed}:\n${committed.map(describeDiff).join('\n')}`,
            uncommitted.length && `  Not committed:\n${uncommitted.map(describeStatus).join('\n')}`
        ].filter(Boolean);

        throw new Error(
            `This checkout has changes of its own, so it was not upgraded and nothing was changed:\n${sections.join('\n')}\n` +
                `Save them on a branch of their own, put this checkout back on ${installed}, run it again, and apply them ` +
                'again afterwards.'
        );
    }

    if (spawnSync('git', ['merge-base', '--is-ancestor', installed, target], { cwd: __dirname }).status !== 0) {
        throw new Error(`${target} is not built on ${installed}, so this checkout can't move to it.`);
    }

    console.log(`Installed release: ${label(installed)}\nTarget release:    ${label(target)}`);
    console.log('No changes of your own were found, so nothing stands in the way.');
    console.log(`Changes in ${target}: ${git('diff', '--shortstat', installed, target).trim()}`);

    if (!values['prod-run']) {
        console.log('This was a dry run, and nothing was changed. Add --prod-run to apply the update.');

        return;
    }

    const previous = git('rev-parse', 'HEAD');
    const branch = git('branch', '--show-current');

    /** What puts the checkout back where it was. The checkout had no changes of its own, so nothing is lost. */
    const rollback = `${branch ? `git reset --hard ${previous}` : `git checkout ${previous}`} && npm ci`;

    if (branch) {
        git('merge', '--ff-only', target);
    } else {
        git('checkout', '--detach', target);
    }

    console.log(`Moved to ${target}. Installing its dependencies with npm ci.`);

    if (spawnSync('npm', ['ci'], { cwd: __dirname, stdio: 'inherit' }).status !== 0) {
        throw new Error(`${target} is in place, but npm ci failed. To go back to ${installed}, run:\n  ${rollback}`);
    }

    console.log(
        [
            `Updated from ${installed} to ${target}. No database migrations were run.`,
            'Next, in this order:',
            '  1. Run npm run preflight from this folder, and wait for every check to pass.',
            '  2. Start or restart the API and the portal.',
            `If pre-flight fails, go back to ${installed} with:\n  ${rollback}`
        ].join('\n')
    );
});

/** Runs one workspace's script through Turborepo, which first builds the packages it depends on. */
const runCheck = (name, script) => () =>
    spawn('npx', ['turbo', 'run', script, '--only', `--filter=@mayday-command/${name}`], { stdio: 'inherit' });

/** Registers a task for each check, such as `api:lint`, and one for each workspace, such as `pre-flight:api`. */
const workspaceTasks = workspaces.map(({ checks, name }) => {
    const checkTasks = checks.map((script) => {
        const taskName = `${name}:${script}`;
        gulp.task(taskName, runCheck(name, script));

        return taskName;
    });
    const workspaceTask = `pre-flight:${name}`;
    gulp.task(workspaceTask, gulp.series(checkTasks));

    return workspaceTask;
});

gulp.task('pre-flight', gulp.series('env:check', workspaceTasks));
