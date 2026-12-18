# Contributing to Mayday Command

Thanks for your interest in contributing! This guide covers how to propose changes, set up the repository, and open a pull request.

> **Project status:** Mayday Command is in early development. The repository layout is still changing, and some apps under `apps/` have not been adapted yet.

## Before You Start

- **Bugs:** Open a [Bug Report](https://github.com/carbondigitalus/mayday-command/issues/new/choose).
- **Features and substantial changes:** Open a [Feature Request](https://github.com/carbondigitalus/mayday-command/issues/new/choose) first. Describe the workflow, who it affects (agents, customers, or operators), and where it breaks down today. Agreeing on the approach before writing code saves everyone time.
- **Questions:** Open a [Support Request](https://github.com/carbondigitalus/mayday-command/issues/new/choose).
- **Security vulnerabilities:** Do **not** open a public issue. Follow the [security policy](security.md).

Search existing issues (open and closed) before opening a new one.

## Development Setup

### Prerequisites

- Node.js, at the version in [`.nvmrc`](../.nvmrc) (run `nvm use` if you use nvm)
- npm 11
- PostgreSQL
- Docker, installed and running. The integration tests in pre-flight start their own PostgreSQL, Redis, and S3-compatible storage with it.
- Google Chrome. The portal's browser tests run it headless as part of pre-flight, whichever browser you use day to day.

### Install

Mayday Command is a [Turborepo](https://turbo.build/) monorepo using npm workspaces. Install dependencies once from the repository root:

```sh
git clone https://github.com/carbondigitalus/mayday-command.git
cd mayday-command
npm install
```

Don't run `npm install` inside individual apps or packages.

### Repository Layout

| Path                       | Contents                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| `apps/api`                 | NestJS API: ticket data, permissions, email processing, and provider webhooks                 |
| `apps/portal`              | Next.js app: login and registration, agent workspace, public intake form, and customer portal |
| `apps/web`                 | Next.js app: public website                                                                   |
| `apps/docs`                | Docusaurus app: documentation site                                                            |
| `packages/branding-config` | The portal's name, colors, fonts, and logos                                                   |
| `packages/*`               | Shared code and tooling (ESLint, Jest, Prettier, and TypeScript configs; shared utilities)    |

### Run

```sh
npm run start:dev
```

## Making Changes

### Branches

Branch from `main` and name your branch by the issue's type on GitHub (feature, bug or task), a short slug of its title, and the issue number:

- `feature-[short-title]-[issue-number]` for new features and enhancements, such as `feature-ticket-search-42`
- `bug-[short-title]-[issue-number]` for bug fixes, such as `bug-login-lockout-57`
- `task-[short-title]-[issue-number]` for other work, such as `task-update-dependencies-63`

The short title is lowercase, with words joined by hyphens.

### Code Style

Formatting and linting use the shared configs in `packages/prettier-config` and `packages/eslint-config`. Fix lint errors instead of suppressing them.

### Checks

Run the pre-flight checks from the repository root before opening a pull request:

```sh
npm run preflight
```

This goes through each package, then each app, running that workspace's formatting, linting, type checks, tests and build, as far as it has them. It stops at the first failure, and the task name in the output shows where, such as `api:lint`. Formatting rewrites files, so commit anything it changes.

While fixing a failure, you can run part of it:

```sh
npx gulp pre-flight:portal   # every check for one app or package
npx gulp portal:lint         # one check
```

Run `npm run preflight` once more in full before you open the pull request.

The workspaces and their checks are listed in [`gulpfile.cjs`](../gulpfile.cjs). If you add, remove or rename a workspace's check, update that list.

The `test:integration` checks run the real API against PostgreSQL, Redis, and storage in Docker, and the portal's also run the real portal in Chrome. Each run starts its own containers, on their own ports, and removes them afterward, so it never touches your development data. Run them alone with:

```sh
npm run test:integration
```

Add or update tests for the behavior you change.

### Accessibility Tests

The portal and the website are tested against WCAG 2.2 AA and axe's best-practice rules. Each page is opened in headless Chrome, scanned with axe, and, where a person at a keyboard could get stuck, driven with the keyboard. The shared helpers are in `packages/a11y-testing`. Chrome must be installed. Run them with:

```sh
npm run test:a11y                              # the portal and the website
npm run test:a11y --workspace=@mayday-command/portal
npm run test:a11y --workspace=@mayday-command/web
```

The portal runs against a stub API, so it needs no Docker. The website is built and served as in production, so its Content-Security-Policy applies.

**Reading a failure.** Each test names the page and its state. For each violation the report gives the rule, its impact, the WCAG criteria, a link that explains the fix, and the selector and HTML of every element involved. A violation fails the test like any other failing test. There is no allow list, and a test never changes the page. axe also lists results it could not decide, such as text over a photo. Those are printed under the test as "needs a human look" and don't fail it, so check them by eye.

**Adding a page.** Add a `scanPage` test for the page and each state a visitor can reach, such as an error or an open menu, to the spec for its area in `apps/portal/tests/a11y` or `apps/web/tests/a11y`. Add the route to `apps/portal/tests/a11y/support/routes.ts`, so the 320 pixel reflow and page title tests visit it. The stub API's test switches (`POST /__role`, `/__account`, `/__ticket` and others) are listed at the top of `apps/portal/tests/e2e/support/stub-api.ts`.

**What the tests can't check.** Automated checks find only a part of the real problems. Before a change that adds or reworks a page, also check these by hand:

- Read the page with a screen reader, such as VoiceOver, and listen for what each control and message announces.
- Zoom the browser to 200%, and turn on increased text spacing, and check that nothing is cut off or overlaps.
- Check that headings, link text, button names and image descriptions make sense out of context.
- Use the page with the keyboard only, and check that the order of focus follows the order of the page.
- Check that nothing relies on colour alone, and that the page works with the system's reduced motion setting.

## Pull Requests

1. Fill out the pull request template, and link the related issue (for example, `Closes #123`).
2. Keep each pull request focused on one change.
3. Write the release notes for agents, customers, or operators. If operators need to do anything when upgrading (environment variables, database migrations, or mail provider setup), explain what.
4. Add the `breaking change` label if existing installations need manual steps to upgrade.

## License

Mayday Command is licensed under the [MIT License](../license.md). By contributing, you agree that your contributions are licensed under the same terms.
