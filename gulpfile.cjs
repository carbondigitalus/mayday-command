// Core Modules
const { spawn } = require('child_process');
const { existsSync, readdirSync, readFileSync } = require('fs');
const { extname, join, relative } = require('path');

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

/** Runs one workspace's script through Turborepo. `--only` skips the packages' builds that Turborepo would otherwise
 * schedule before every check. Pre-flight builds each package once, at the end of its own checks, and `workspaces`
 * lists packages before the apps that depend on them, so each build is already up to date when a later check needs
 * it. */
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
