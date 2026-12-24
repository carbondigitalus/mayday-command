// Core Modules
const { spawn, spawnSync } = require('child_process');
const { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } = require('fs');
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

/** Where the ZAP scan keeps its report while it runs. Git ignores it, and the scan removes it. */
const scanReportDirectory = join(__dirname, '.scan-reports');

/** Fails with a plain message when Docker isn't running, since both scans run their tools in containers. */
const requireDocker = () => {
    const { status } = spawnSync('docker', ['info'], { stdio: 'ignore' });

    if (status !== 0) {
        throw new Error('Docker is not running. Start it and run this again.');
    }
};

/** Runs a Docker command without showing its output, and returns its exit code and everything it printed. */
const docker = (args) => {
    const { status, stderr, stdout } = spawnSync('docker', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

    return { output: `${stdout}${stderr}`.trim(), status };
};

/** Prints a scan's findings and fails the task. Nothing after it runs, so a scan with any finding stops pre-flight
 * the way a failed lint or test does. */
const failScan = (name, count, lines) => {
    console.error(`${lines.join('\n')}\n`);

    throw new Error(`${name} found ${count} ${count === 1 ? 'problem' : 'problems'}. Fix them, then run it again.`);
};

/** The gitleaks image. Keep it the same version as the Secret Scan job in `.github/workflows/pr-checks.yaml`, so
 * pre-flight finds what the pull request check would. */
const gitleaksImage = 'zricethezav/gitleaks:v8.30.1';

/** Where this branch left `main`, the way the pull request check bounds its scan, or `null` when neither
 * `origin/main` nor `main` exists here. */
const branchBase = () => {
    for (const ref of ['origin/main', 'main']) {
        const { status, stdout } = spawnSync('git', ['merge-base', ref, 'HEAD'], { cwd: __dirname, encoding: 'utf8' });

        if (status === 0 && stdout.trim()) {
            return stdout.trim();
        }
    }

    return null;
};

/** Scans for secrets with gitleaks, in a container. It reads the commits this branch has added since `main`, which
 * is what the pull request's Secret Scan reads, then the changes not committed yet, so a leak is found before it is
 * in any commit. Without a `main` to compare to it reads the whole history.
 *
 * Findings are redacted, so the secret itself never reaches the terminal. Any finding fails the task. */
gulp.task('scan:secrets', async () => {
    requireDocker();

    const base = branchBase();
    const scans = [
        {
            label: base ? `commits since ${base.slice(0, 7)}` : 'all commits',
            logOptions: base ? [`--log-opts=${base}..HEAD`] : []
        },
        { label: 'uncommitted changes', logOptions: ['--pre-commit'] }
    ];

    for (const { label, logOptions } of scans) {
        const flags = ['--redact', '--no-banner', '--no-color', '--exit-code', '1', ...logOptions].join(' ');
        const { output, status } = docker([
            'run',
            '--rm',
            '--volume',
            `${__dirname}:/repo:ro`,
            '--entrypoint',
            '/bin/sh',
            gitleaksImage,
            '-c',
            `git config --global --add safe.directory /repo && cd /repo && gitleaks git /repo ${flags}`
        ]);

        if (status === 1) {
            const count = Number(/leaks found: (\d+)/.exec(output)?.[1] ?? 1);

            failScan('scan:secrets', count, [`Secrets found in ${label}:`, output]);
        }

        if (status !== 0) {
            throw new Error(`scan:secrets could not run gitleaks on the ${label}:\n${output}`);
        }
    }

    console.log('scan:secrets found no secrets.');
});

/** Scans the whole repository with SonarQube Community Build. It starts a throwaway server in Docker, runs the
 * scanner against `sonar-project.properties`, and removes the server. Nothing the server learns is kept.
 *
 * Every open issue and every security hotspot that needs a review is printed, grouped by file, and any of them
 * fails the scan. So does a failed analysis or quality gate. */
gulp.task('scan:sonar', async () => {
    requireDocker();

    const adminAuth = `Basic ${Buffer.from('admin:admin').toString('base64')}`;
    const network = 'mayday-sonar-scan';
    const port = 9100;
    const projectKey = 'mayday-command';
    const scannerImage = 'sonarsource/sonar-scanner-cli:12.1';
    const server = 'mayday-sonar-scan-server';
    const serverImage = 'sonarqube:26.12.0.136340-community';
    const serverURL = `http://localhost:${port}`;
    const startupSeconds = 300;

    /** Calls the server's API as its default admin, and returns the JSON it answers with. The server drops a
     * connection that sat idle while the scanner ran, so a call that cannot connect is tried again. */
    const api = async (path, options = {}) => {
        let response;

        for (let attempt = 1; !response; attempt += 1) {
            try {
                response = await fetch(`${serverURL}${path}`, { ...options, headers: { Authorization: adminAuth } });
            } catch (error) {
                if (attempt === 3) {
                    throw new Error(
                        `SonarQube could not be reached for ${path}: ${error.cause?.code ?? error.message}`
                    );
                }

                await new Promise((resolve) => setTimeout(resolve, 2000));
            }
        }

        if (!response.ok) {
            throw new Error(`SonarQube answered ${response.status} for ${path}.`);
        }

        return response.json();
    };

    /** Reads every page of a search the server answers in pages, such as issues or hotspots. */
    const searchAll = async (path, listKey) => {
        const found = [];
        let total = 1;

        for (let page = 1; found.length < total && page <= 20; page += 1) {
            const result = await api(`${path}&ps=500&p=${page}`);
            total = result.paging?.total ?? result.total;
            found.push(...result[listKey]);
        }

        return found;
    };

    /** Removes the server and its network, including any left behind by a run that was interrupted. */
    const cleanUp = () => {
        docker(['rm', '--force', '--volumes', server]);
        docker(['network', 'rm', network]);
    };

    cleanUp();

    try {
        const networkResult = docker(['network', 'create', network]);

        if (networkResult.status !== 0) {
            throw new Error(`Docker could not create the network for SonarQube.\n${networkResult.output}`);
        }

        const serverResult = docker([
            'run',
            '--detach',
            '--name',
            server,
            '--network',
            network,
            '--publish',
            `127.0.0.1:${port}:9000`,
            serverImage
        ]);

        if (serverResult.status !== 0) {
            throw new Error(`Docker could not start SonarQube. Is port ${port} free?\n${serverResult.output}`);
        }

        console.log(`Starting SonarQube (up to ${startupSeconds} seconds).`);

        const deadline = Date.now() + startupSeconds * 1000;
        let up = false;

        while (!up && Date.now() < deadline) {
            try {
                const status = await (await fetch(`${serverURL}/api/system/status`)).json();
                up = status.status === 'UP';
            } catch {
                up = false;
            }

            if (!up) {
                await new Promise((resolve) => setTimeout(resolve, 3000));
            }
        }

        if (!up) {
            throw new Error(`SonarQube did not start within ${startupSeconds} seconds.`);
        }

        const { token } = await api('/api/user_tokens/generate?name=scan&type=GLOBAL_ANALYSIS_TOKEN', {
            method: 'POST'
        });

        console.log('Scanning the repository.');

        const scanner = docker([
            'run',
            '--rm',
            '--network',
            network,
            '--env',
            `SONAR_HOST_URL=http://${server}:9000`,
            '--env',
            `SONAR_TOKEN=${token}`,
            '--volume',
            `${__dirname}:/usr/src`,
            scannerImage,
            '-Dsonar.qualitygate.wait=true'
        ]);

        if (scanner.status !== 0) {
            console.error(scanner.output);

            throw new Error('The SonarQube analysis failed.');
        }

        const issues = await searchAll(`/api/issues/search?componentKeys=${projectKey}&resolved=false`, 'issues');
        const hotspots = await searchAll(`/api/hotspots/search?project=${projectKey}&status=TO_REVIEW`, 'hotspots');
        const findings = [
            ...issues.map(({ component, line, message, rule, severity, type }) => ({
                file: component.replace(`${projectKey}:`, ''),
                line,
                text: `${severity.padEnd(8)} ${type.toLowerCase().padEnd(10)} ${rule}  ${message}`
            })),
            ...hotspots.map(({ component, line, message, securityCategory, vulnerabilityProbability }) => ({
                file: component.replace(`${projectKey}:`, ''),
                line,
                text: `${vulnerabilityProbability.padEnd(8)} hotspot    ${securityCategory}  ${message}`
            }))
        ].sort((a, b) => a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0));

        if (findings.length > 0) {
            const lines = [];

            findings.forEach(({ file, line, text }, index) => {
                if (index === 0 || findings[index - 1].file !== file) {
                    lines.push(`\n${file}`);
                }

                lines.push(`  ${String(line ?? '-').padStart(5)}  ${text}`);
            });

            failScan('SonarQube', findings.length, lines);
        }

        console.log('SonarQube found nothing to fix.');
    } finally {
        cleanUp();
    }
});

/** Scans the public website with the OWASP ZAP baseline scan, which only watches: it crawls the pages for a minute
 * and reports what passive rules notice, such as missing security headers. It never attacks the site.
 *
 * It builds the site, serves it on a local port, runs ZAP in Docker, prints every alert with the pages it was seen
 * on, and stops the site. Any alert fails the scan, except one for a rule that
 * `apps/web/tests/security/zap-baseline.conf` lists as `IGNORE`. */
gulp.task('scan:zap', async () => {
    requireDocker();

    const image = 'ghcr.io/zaproxy/zaproxy:2.17.1';
    const port = 3031;
    const reportDirectory = join(scanReportDirectory, 'zap');
    const webDirectory = join(__dirname, 'apps', 'web');

    const build = spawnSync('npx', ['turbo', 'run', 'build', '--filter=@mayday-command/web'], {
        cwd: __dirname,
        stdio: 'inherit'
    });

    if (build.status !== 0) {
        throw new Error('The website did not build.');
    }

    rmSync(reportDirectory, { force: true, recursive: true });
    mkdirSync(reportDirectory, { recursive: true });
    chmodSync(reportDirectory, 0o777);
    copyFileSync(
        join(webDirectory, 'tests', 'security', 'zap-baseline.conf'),
        join(reportDirectory, 'zap-baseline.conf')
    );

    const site = spawn(
        process.execPath,
        [require.resolve('next/dist/bin/next', { paths: [webDirectory] }), 'start', '--port', String(port)],
        { cwd: webDirectory, env: { ...process.env, NODE_ENV: 'production' }, stdio: 'ignore' }
    );

    try {
        const deadline = Date.now() + 60 * 1000;
        let answering = false;

        while (!answering && Date.now() < deadline && site.exitCode === null) {
            try {
                answering = (await fetch(`http://localhost:${port}/`)).ok;
            } catch {
                answering = false;
            }

            if (!answering) {
                await new Promise((resolve) => setTimeout(resolve, 1000));
            }
        }

        if (!answering) {
            throw new Error(`The website did not answer on port ${port}.`);
        }

        console.log('Scanning the website with ZAP.');

        const scan = docker([
            'run',
            '--rm',
            '--add-host',
            'host.docker.internal:host-gateway',
            '--volume',
            `${reportDirectory}:/zap/wrk:rw`,
            image,
            'zap-baseline.py',
            '-t',
            `http://host.docker.internal:${port}`,
            '-c',
            'zap-baseline.conf',
            '-J',
            'zap.json'
        ]);
        const reportPath = join(reportDirectory, 'zap.json');

        if (scan.status > 2 || !existsSync(reportPath)) {
            console.error(scan.output);

            throw new Error(`The ZAP baseline scan did not finish (exit code ${scan.status}).`);
        }

        const ignoredRules = new Set(
            readFileSync(join(reportDirectory, 'zap-baseline.conf'), 'utf8')
                .split('\n')
                .filter((line) => !line.startsWith('#'))
                .map((line) => line.split('\t'))
                .filter(([, level]) => level === 'IGNORE')
                .map(([rule]) => rule)
        );
        const alerts = JSON.parse(readFileSync(reportPath, 'utf8'))
            .site.flatMap((entry) => entry.alerts)
            .filter(({ pluginid }) => !ignoredRules.has(pluginid));

        if (alerts.length > 0) {
            const lines = alerts.flatMap(({ alert, instances, pluginid, riskdesc }) => [
                `\n${riskdesc.split(' (')[0].padEnd(13)} ${alert}  [rule ${pluginid}]`,
                ...[
                    ...new Set(
                        instances.map(({ uri }) => uri.replace(`host.docker.internal:${port}`, `localhost:${port}`))
                    )
                ]
                    .slice(0, 5)
                    .map((uri) => `  ${uri}`)
            ]);

            failScan('ZAP', alerts.length, lines);
        }

        console.log('ZAP found nothing to fix.');
    } finally {
        site.kill();
        rmSync(reportDirectory, { force: true, recursive: true });
    }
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

gulp.task('pre-flight', gulp.series('env:check', 'scan:secrets', workspaceTasks, 'scan:sonar', 'scan:zap'));
