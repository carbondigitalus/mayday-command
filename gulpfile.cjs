// Core Modules
const { spawn } = require('child_process');

// NPM Modules
const gulp = require('gulp');

/** What pre-flight runs: each package, then each app, with its checks in order. Packages come first because the apps
 * depend on them. A workspace only lists the scripts its `package.json` has, so add a script here when you add one
 * there. Packages with no scripts are left out. */
const workspaces = [
    { checks: ['typecheck', 'build'], name: 'jest-config' },
    { checks: ['typecheck', 'test:unit', 'build'], name: 'utils' },
    { checks: ['format', 'lint', 'typecheck', 'test:unit', 'test:e2e', 'test:integration', 'build'], name: 'api' },
    { checks: ['format', 'lint', 'typecheck', 'test:unit', 'test:e2e', 'test:integration', 'build'], name: 'portal' },
    { checks: ['lint', 'typecheck', 'build'], name: 'web' }
];

/** Runs one workspace's script through Turborepo, which first builds the packages it depends on. */
const runCheck = (name, script) => () =>
    spawn('npx', ['turbo', 'run', script, `--filter=@mayday-command/${name}`], { stdio: 'inherit' });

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

gulp.task('pre-flight', gulp.series(workspaceTasks));
