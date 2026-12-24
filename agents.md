# Agent Instructions

Instructions for AI coding agents working in the Mayday Command repository. `claude.md` imports this file.

## Project

Mayday Command is open-source help desk software, built by Carbon Digital and licensed under MIT. It's a Turborepo monorepo using npm workspaces.

- `apps/api`: NestJS API. Ticket data, permissions, email processing, and provider webhooks.
- `apps/portal`: Next.js app. Login and registration, the agent workspace, the public intake form, and the customer portal.
- `apps/web`: Next.js app. The public website at `maydaycommand.com`. It doesn't use the API.
- `apps/docs`: Docusaurus app. The documentation site. It doesn't use the API.
- `packages/*`: shared ESLint, Jest, Prettier, and TypeScript configs, plus shared utilities and the portal's branding (`packages/branding-config`: name, colors, fonts, and logos).

The apps were copied from another project and are being converted one at a time. Expect leftover code, URLs, and env vars. Remove or replace them only in the area you've been asked to work on.

## Scope

- Work only in the app, package, or folder the user names. Don't read, search, or edit anything outside it unless the user asks.
- Run searches from inside the scoped folder, not from the repository root.
- If something outside the scope looks relevant, say so in one line and ask before looking.
- When the user asks a question, answer it. Don't start an investigation to answer it.
- On a numbered list of tasks, finish one item and wait for the go-ahead before starting the next.

## Accuracy

- Check before you claim anything, including what you have or haven't done in this session.
- At the end of each step, list every file you read, created, edited, or deleted. Flag anything outside the scope.
- Report check results as they are. If a check fails or was skipped, say so.

## Don't, without being asked

- Commit, push, or open pull requests.
- Install, add, or remove dependencies, or run `npm install`.
- Edit `.env*` files. They're gitignored and hold real values; tell the user which variables to set instead.
- Connect to a database, even to read. Give the user the SQL to run.
- Add GitHub Actions or other CI workflows.
- Suppress lint errors with `eslint-disable` comments. Fix the underlying issue.

## Conventions

- **File names:** lowercase, including `readme.md`, `license.md`, `agents.md`, and `claude.md`. Don't rename files to uppercase.
- **YAML:** use the `.yaml` extension.
- **Formatting:** Prettier, from `packages/prettier-config`: 4-space indentation, single quotes (also in JSX), 120-character lines, semicolons, and no trailing commas.
- **Acronyms in identifiers:** all caps, such as `SEOConfig`, `HTTPClientService`, `nextJSConfig`, and `userID`.
- **Import groups:** label them with comments: `// NPM Modules` for packages, then `// Custom Modules` for files in the same app or package. Root config files use `// Shared Modules` for workspace packages.
- **Comments:** apart from the import group labels, all comments are TSDoc (`/** ... */`). Don't use other `//` line comments or `/* ... */` block comments.
- **Object keys:** keep keys in config objects in alphabetical order, matching the existing configs.
- **JSX:** put `id` before `className`.
- **Commit messages:** short and lowercase, such as `setup web app root files`.
- **Branches:** `feature-[short-title]-[issue-number]`, `bug-[short-title]-[issue-number]` or `task-[short-title]-[issue-number]`, named for the issue's type on GitHub, with the short title lowercase and hyphenated, such as `feature-ticket-search-42`.

## Environment Variables

- Type each app's variables in `packages/typescript-config/src/<app>.d.ts` (`api.d.ts`, `portal.d.ts`, `web.d.ts`). The app's `tsconfig.json` includes that file and `global.d.ts`.
- Turborepo runs in strict env mode. A variable a build needs must be listed in that task's `env` array in `turbo.json`, or it's undefined during the build.

## Pre-Flight Checks

"Pre-Flight Checks" (or "pre-flight") is the full set of checks, run from the repository root with one command:

```sh
npm run preflight
```

It runs `gulpfile.cjs`, which goes through the workspaces one at a time, packages before the apps that depend on them, and runs each workspace's checks in order through Turborepo with `--only`, so a check doesn't re-run the packages' builds. Each package builds once, at the end of its own checks:

| Order | Workspace         | Checks, in order                                                                                          |
| ----- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| 0     | root              | `env:check` (compares each app's code, `packages/typescript-config` types and `.env.example` file)        |
| 1     | root              | `scan:secrets` (gitleaks, needs Docker)                                                                   |
| 2     | `jest-config`     | `audit`, `typecheck`, `build`                                                                             |
| 3     | `utils`           | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 4     | `a11y-testing`    | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 5     | `branding-config` | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 6     | `api`             | `audit`, `format`, `lint`, `typecheck`, `test:unit`, `test:e2e`, `test:integration`, `build`              |
| 7     | `portal`          | `audit`, `format`, `lint`, `typecheck`, `test:unit`, `test:e2e`, `test:integration`, `test:a11y`, `build` |
| 8     | `web`             | `audit`, `lint`, `typecheck`, `test:a11y`, `build`                                                        |
| 9     | `docs`            | `audit`, `format`, `typecheck`, `build`                                                                   |
| 10    | root              | `scan:sonar`, `scan:zap` (both need Docker)                                                               |

`gulpfile.cjs` is the source of truth. When a workspace gains, loses, or renames one of these scripts, or a workspace is added or removed, update the list in `gulpfile.cjs` and this table in the same change.

Rules:

- **Run pre-flight only when the user tells you to.** The user decides when a work item is ready for pre-flight. Don't start it on your own, and don't run it after individual edits.
- **When told to run pre-flight, run all of it.** Every work item gets the full run, including small ones, config edits, and documentation.
- **Use `npm run preflight`.** Don't replace it with a single workspace's task (such as `npx gulp pre-flight:portal` or `npx gulp portal:lint`), app-level scripts, `npx tsc`, `npx eslint`, `npx prettier --check`, or any other partial check. A partial check is never a substitute for pre-flight.
- **Stop at the first failure and report it.** The run stops there on its own. Once the cause is fixed, run `npm run preflight` again from the start.
- **A check that can't run is a failure.** For example, a missing script, a missing dependency, a missing env variable, or Docker not running for `test:integration`. Report it; don't skip it or call it passed.
- **Report every result.** For each task, such as `api:lint`, say whether it passed or failed, and give the relevant output for any failure. If `format` changed any files, list them.
- **The work isn't verified until pre-flight passes.** Don't describe a work item as finished, working, or verified until every task passes. If pre-flight hasn't run yet, say so. If it stopped early, say which task failed and why.
