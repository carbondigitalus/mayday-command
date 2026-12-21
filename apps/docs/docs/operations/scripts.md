---
id: scripts
sidebar_position: 3
title: Scripts and checks
---

Run these from the repository root unless noted. Turborepo runs a script in every workspace that has it.

## Root scripts

| Script                                                                             | Does                                                                                         |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `npm run docker:up`, `docker:down`                                                 | Start and stop the local services.                                                           |
| `npm run start:dev`                                                                | Start the API, portal and web in development. The docs app is left out; start it on its own. |
| `npm run build`                                                                    | Build every workspace.                                                                       |
| `npm run build:api`, `build:portal`, `build:web`, `build:docs`                     | Build one app (and what it depends on).                                                      |
| `npm run build:web:staging`                                                        | Build the website with `.env.staging`.                                                       |
| `npm run start:api:prod`, `start:portal:prod`, `start:web:prod`, `start:docs:prod` | Start one built app.                                                                         |
| `npm run format`, `lint`, `typecheck`                                              | Run that check in every workspace that has it. `format` and `lint` fix what they can.        |
| `npm run format:check`, `lint:check`                                               | The same checks without fixing anything. The pull request checks use these.                  |
| `npm run scan:sonar`, `scan:zap`                                                   | Security scans in Docker, SonarQube and the ZAP baseline.                                    |
| `npm run test:unit`                                                                | Unit tests (the website is excluded).                                                        |
| `npm run test:e2e`                                                                 | End-to-end tests (the website is excluded).                                                  |
| `npm run test:integration`                                                         | Integration tests, one workspace at a time (the website is excluded).                        |
| `npm run test:a11y`                                                                | Accessibility tests.                                                                         |
| `npm run env:check`                                                                | Compares each app's code, its typed variables and its `.env.example`.                        |
| `npx gulp upgrade-version`                                                         | A dry run; `--prod-run` upgrades. See [Upgrades](../deployment/upgrades.md).                 |
| `npm run preflight`                                                                | The full set of checks, below.                                                               |

See [Testing](../development/testing.md) for what each test kind covers.

## Scripts per app

| App    | Scripts                                                                                                                                                                                            |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API    | `audit`, `start:dev` (watch mode), `start:debug`, `start:prod`, `build`, `docs:generate`, `format`, `format:check`, `lint`, `lint:check`, `typecheck`, `test:unit`, `test:e2e`, `test:integration` |
| Portal | `start:dev` (port 3000), `start:prod`, `build`, `format`, `format:check`, `lint`, `lint:check`, `typecheck`, `test:unit`, `test:watch`, `test:e2e`, `test:integration`, `test:a11y`                |
| Web    | `start:dev` (port 3010), `start:prod`, `build`, `build:staging`, `lint`, `lint:check`, `typecheck`, `test:a11y`                                                                                    |
| Docs   | `start:dev` (port 3020), `start:prod`, `build`, `clear`, `docusaurus`, `format`, `format:check`, `typecheck`, `write-heading-ids`                                                                  |

## Production build and start

Each app is built with `npm run build:<app>` and started with `npm run start:<app>:prod`, which sets `NODE_ENV=production` and reads `.env.production`. The API runs `node dist/main.js`; the portal and web run `next start`; the docs build is static files in `apps/docs/build` that any static host can serve. A guide to deploying is [planned](../deployment/self-hosting.md).

## Pre-flight

`npm run preflight` runs every workspace's checks, one workspace at a time, with packages before the apps that depend on them, stopping at the first failure.

| Order | Workspace         | Checks, in order                                                                                          |
| ----- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| 0     | root              | `env:check`                                                                                               |
| 1     | `jest-config`     | `audit`, `typecheck`, `build`                                                                             |
| 2     | `utils`           | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 3     | `a11y-testing`    | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 4     | `branding-config` | `audit`, `typecheck`, `test:unit`, `build`                                                                |
| 5     | `api`             | `audit`, `format`, `lint`, `typecheck`, `test:unit`, `test:e2e`, `test:integration`, `build`              |
| 6     | `portal`          | `audit`, `format`, `lint`, `typecheck`, `test:unit`, `test:e2e`, `test:integration`, `test:a11y`, `build` |
| 7     | `web`             | `audit`, `lint`, `typecheck`, `test:a11y`, `build`                                                        |
| 8     | `docs`            | `audit`, `format`, `typecheck`, `build`                                                                   |
| 9     | root              | `scan:sonar`, `scan:zap` (both need Docker)                                                               |

The source of truth is `gulpfile.cjs`. A check that cannot run, such as a missing script or Docker not running for the integration tests, counts as a failure.
