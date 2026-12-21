---
id: testing
sidebar_position: 3
title: Testing
---

## Pre-flight

`npm run preflight`, run from the repository root, is the full set of checks. It first compares each app's environment variables with its `.env.example` file and the types in `packages/typescript-config`. It then goes through the workspaces one at a time, with the packages first and the apps that depend on them after, and runs each one's checks in order.

| Order | Workspace         | Checks, in order                                                                                          |
| ----- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| 1     | `jest-config`     | `audit`, `typecheck`, `build`                                                                             |
| 2     | `utils`           | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 3     | `a11y-testing`    | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 4     | `branding-config` | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 5     | `api`             | `audit`, `format`, `lint`, `typecheck`, `test:unit`, `test:e2e`, `test:integration`, `build`              |
| 6     | `portal`          | `audit`, `format`, `lint`, `typecheck`, `test:unit`, `test:e2e`, `test:integration`, `test:a11y`, `build` |
| 7     | `web`             | `audit`, `lint`, `typecheck`, `test:a11y`, `build`                                                        |
| 8     | `docs`            | `audit`, `format`, `typecheck`, `build`                                                                   |
| 9     | root              | `scan:sonar`, `scan:zap` (both need Docker)                                                               |

It stops at the first failure, and the task name in the output shows where, such as `api:lint`. Formatting rewrites files, so commit anything it changes. The last stage starts SonarQube and the ZAP baseline scan in Docker, which adds about four minutes. The list lives in [`gulpfile.cjs`](https://github.com/carbondigitalus/mayday-command/blob/main/gulpfile.cjs).

## Kinds of tests

- **Unit tests** (`test:unit`) check one piece of code at a time.
- **End-to-end tests** (`test:e2e`) send HTTP requests to the API, and drive the portal in a browser against a stub API.
- **Integration tests** (`test:integration`) run the real API against PostgreSQL, Redis and storage in Docker, and the portal's also run the real portal in Chrome. Each run starts its own containers, on their own ports, and removes them afterward, so it never touches your development data. Docker must be running. Run them alone with `npm run test:integration`.
- **Accessibility tests** (`test:a11y`) check the portal and the website against WCAG 2.2 AA and axe's best-practice rules.

## Accessibility tests

Each page is opened in headless Chrome, scanned with axe, and, where a person at a keyboard could get stuck, driven with the keyboard. The shared helpers are in `packages/a11y-testing`. Chrome must be installed.

```sh
npm run test:a11y                                      # the portal and the website
npm run test:a11y --workspace=@mayday-command/portal
npm run test:a11y --workspace=@mayday-command/web
```

The portal runs against a stub API, so it needs no Docker. The website is built and served as in production, so its Content-Security-Policy applies.

A violation fails the test like any other failing test. There is no allow list, and a test never changes the page. Each failure names the page and its state, and gives the rule, its impact, the WCAG criteria, a link that explains the fix, and the selector and HTML of every element involved.

Automated checks find only part of the real problems. Before a change that adds or reworks a page, also check by hand that:

- the page makes sense when read with a screen reader,
- nothing is cut off or overlaps at 200% zoom and with increased text spacing,
- headings, link text, button names and image descriptions make sense out of context,
- the page works with the keyboard alone, and focus follows the order of the page,
- nothing relies on colour alone, and the page works with the system's reduced motion setting.

## Docs site

The docs site has no tests of its own. Its checks are a type check and a build, and the build fails on a broken link.
