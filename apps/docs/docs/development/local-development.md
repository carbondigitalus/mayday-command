---
id: local-development
sidebar_position: 1
title: Local development
---

## Prerequisites

- Node.js at the version in [`.nvmrc`](https://github.com/carbondigitalus/mayday-command/blob/main/.nvmrc). Run `nvm use` if you use nvm.
- npm 11.
- Docker, installed and running.
- Google Chrome, for the portal's and website's browser tests.

## Install

Mayday Command is a Turborepo monorepo using npm workspaces. Install dependencies once, from the repository root:

```sh
git clone https://github.com/carbondigitalus/mayday-command.git
cd mayday-command
npm install
```

Do not run `npm install` inside individual apps or packages.

## Start the services

```sh
npm run docker:up
```

This starts three services with Docker Compose. `npm run docker:down` stops them.

| Service    | Image                  | Default port                        | Notes                                                                          |
| ---------- | ---------------------- | ----------------------------------- | ------------------------------------------------------------------------------ |
| PostgreSQL | `postgres:17-alpine`   | 5432                                | Holds the data.                                                                |
| Redis      | `redis:8-alpine`       | 6379                                | Runs the email queue. Requires a password and keeps its data on disk.          |
| RustFS     | `rustfs/rustfs:latest` | 9000 (S3 API), 9001 (admin console) | S3-compatible storage. A one-time helper container creates the storage bucket. |

Each service reads its settings from environment variables, with defaults for local use: `DB_PORT`, `DB_TABLE`, `DB_USERNAME`, `DB_PASSWORD`, `DB_QUEUE_PORT`, `DB_QUEUE_PASSWORD`, `STORAGE_PORT`, `STORAGE_CONSOLE_PORT`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_REGION` and `STORAGE_BUCKET`. The data lives in Docker volumes, so it survives `docker:down`.

## Run the apps

```sh
npm run start:dev
```

This runs the API, the portal and the website with Turborepo. Their ports:

| App           | Port                                                 |
| ------------- | ---------------------------------------------------- |
| `apps/portal` | 3000                                                 |
| `apps/web`    | 3010                                                 |
| `apps/api`    | Set by `PORT` in the API's environment file          |
| `apps/docs`   | 3020, not started by `npm run start:dev` (see below) |

The docs site is left out of `npm run start:dev`. Run it on its own:

```sh
npx turbo run start:dev --filter=@mayday-command/docs
```

## API reference while developing

The API's routes are described in [`apps/api/docs/openapi.json`](https://github.com/carbondigitalus/mayday-command/blob/main/apps/api/docs/openapi.json), an OpenAPI file any Swagger viewer can open.

While `npm run start:dev` is running, the API also serves it as Swagger UI at `/docs` and as the raw file at `/docs-json`. These two routes exist only in development. The session is a cookie, so to try a request there, sign in first with `POST /account/login`.

After changing a route, run `npm run docs:generate` in `apps/api` and commit the updated file. The unit tests fail while it is out of date.
