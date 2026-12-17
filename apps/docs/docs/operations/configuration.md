---
id: configuration
sidebar_position: 1
title: Configuration
---

Each app reads its settings from an environment file named for the environment: `.env.development`, `.env.production` and so on, next to the app's `package.json`. The committed `.env.example` lists every variable an app needs, and the real files are not committed because they hold secrets. Variables are typed in `packages/typescript-config/src/<app>.d.ts`.

## The API

The API refuses to start when a variable listed in its `.env.example` is missing from `.env.<NODE_ENV>` (checked with `dotenv-safe`). A variable may be set to an empty value.

### Server and portal

| Variable     | Purpose                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `PORT`       | The port the API listens on. Falls back to 3000 when unset.                                                      |
| `PORTAL_URL` | The portal's address. The base of every link in an email, and the one origin browser calls may come from (CSRF). |

### Cookies

| Variable        | Purpose                                                                       |
| --------------- | ----------------------------------------------------------------------------- |
| `COOKIE_DOMAIN` | The session cookie's domain. https subdomains of it are also allowed by CORS. |
| `COOKIE_NAME`   | The session cookie's name.                                                    |

### Database (PostgreSQL)

| Variable      | Purpose                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------- |
| `DB_HOST`     | Server host.                                                                                        |
| `DB_PORT`     | Server port.                                                                                        |
| `DB_TABLE`    | The database name.                                                                                  |
| `DB_USERNAME` | Login user.                                                                                         |
| `DB_PASSWORD` | Login password.                                                                                     |
| `DB_SSL`      | `true` connects over TLS and verifies the server's certificate. Anything else connects without TLS. |

### Queue (Redis)

| Variable            | Purpose                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DB_QUEUE_HOST`     | Redis host.                                                                                                                                        |
| `DB_QUEUE_PORT`     | Redis port.                                                                                                                                        |
| `DB_QUEUE_PASSWORD` | Redis password.                                                                                                                                    |
| `DB_QUEUE_PREFIX`   | Optional prefix for the queue's keys, so two installs can share one Redis. See [Delivery, retries and the queue](../email/queue.md#configuration). |

### Email

| Variable                                                       | Purpose                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD` | The SMTP server and its login.                                                              |
| `EMAIL_FROM`                                                   | The install's name: the sender's display name, and the name used in subjects and templates. |
| `EMAIL_FROM_ADDRESS`                                           | The sender address.                                                                         |

### Tokens

| Variable                                                                                                                                                       | Purpose                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `JWT_ENCRYPTION_KEY`                                                                                                                                           | Any long random string. Every token is encrypted with a key derived from it.                                                               |
| `JWT_TOKEN_ACCESS_SECRET`, `JWT_TOKEN_EMAIL_VERIFY_SECRET`, `JWT_TOKEN_INVITATION_SECRET`, `JWT_TOKEN_MFA_CHALLENGE_SECRET`, `JWT_TOKEN_PASSWORD_RESET_SECRET` | One signing secret per token type, so a token of one kind is never accepted as another.                                                    |
| `JWT_TOKEN_ACCESS_EXPIRES_IN`, `JWT_TOKEN_EMAIL_VERIFY_EXPIRES_IN`, `JWT_TOKEN_MFA_CHALLENGE_EXPIRES_IN`, `JWT_TOKEN_PASSWORD_RESET_EXPIRES_IN`                | How long a token of that type lasts, as a duration such as `30d`, `10m` or `1h`. Invitation tokens last as long as the invitation, 7 days. |

See [Token types](../accounts/signing-in.md#token-types).

### Two-factor

| Variable                | Purpose                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `MFA_REVALIDATION_DAYS` | Days before a sign-in asks for a code again. 30 when unset or not a positive number. |

### Storage (S3-compatible)

| Variable                                             | Purpose                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| `STORAGE_ENDPOINT`                                   | The storage service's address. Path-style addressing is used. |
| `STORAGE_REGION`                                     | The region.                                                   |
| `STORAGE_BUCKET`                                     | The private bucket files go in.                               |
| `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY` | The access key pair.                                          |

## The portal

| Variable                    | Purpose                                                                     |
| --------------------------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`       | The API's address. Used by every page's calls, and for file and logo links. |
| `NEXT_PUBLIC_PORTAL_URL`    | The portal's own address, for canonical links and redirects.                |
| `NEXT_PUBLIC_STORAGE_URL`   | The storage address, allowed in `next.config.js` for images.                |
| `NEXT_PUBLIC_DOMAIN_COOKIE` | The domain for the cookie that remembers the selected organization.         |

`NEXT_PUBLIC_` variables are compiled into the build, so the portal must be rebuilt after changing them. The portal's build lists `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_PORTAL_URL` and `NEXT_PUBLIC_STORAGE_URL` as inputs in `turbo.json`. `NEXT_PUBLIC_DOMAIN_COOKIE` is in `.env.example` but not in the typed variables or that list.

## The website

`apps/web` is the public website and does not use the API. It reads `NEXT_PUBLIC_SITE_URL` for its canonical address and logs `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STORAGE_URL_FILES`, `NEXT_PUBLIC_STORAGE_URL_UPLOADS` and `NEXT_PUBLIC_STORAGE_URL_WIDGET` at start-up. Its `.env.example` also lists `CONTENT_API_KEY`, `CONTENT_API_URL`, `DEPLOY_HOOK`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_SSO_URL`, `NEXT_PUBLIC_STORAGE_FILES` and `NEXT_PUBLIC_STORAGE_UPLOADS`, which nothing in the app reads yet. They are leftovers from the project the apps were copied from and will be removed as the website is converted.

## The docs

`apps/docs` has no environment variables.

## Which file is read

| Command                                      | API reads          | Next apps read     |
| -------------------------------------------- | ------------------ | ------------------ |
| `npm run start:dev`                          | `.env.development` | `.env.development` |
| `npm run start:prod` (`NODE_ENV=production`) | `.env.production`  | `.env.production`  |

The pre-flight `env:check` step compares each app's code, its typed variables and its `.env.example`. See [Scripts and checks](./scripts.md).
