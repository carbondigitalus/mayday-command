---
id: platform
sidebar_position: 5
title: Platform security behaviour
---

## Every request

- **Response envelope.** Successful responses are wrapped as `{ data }`. The same interceptor logs the HTTP call.
- **Validation.** Request bodies are validated against their DTOs, and properties a DTO does not declare are stripped (`whitelist`).
- **CSRF protection.** Browser calls must come from the trusted origin, the origin of `PORTAL_URL`. Callers that are not browsers pass.
- **Security headers** are set by Nest, and the API trusts two proxy hops (`trust proxy` 2).
- **No route prefix.** Routes are served from the root, such as `/ticket`.

## CORS

Allowed origins are https subdomains of `COOKIE_DOMAIN`, plus `localhost` and `127.0.0.1` on any port. Credentials are allowed and `Retry-After` is exposed to the browser.

## Secrets never in responses

One-time codes, reset links and invitation tokens go only by email. The one exception is the `emailVerificationToken` returned when registering, which only opens the verification page: the 6-digit code itself is emailed.

## Errors

Global filters turn JWT problems, rate limiting and database errors into the messages and status codes in these pages. Two places answer on their own: registering a duplicate email and the token handlers.

## Startup

The API checks its environment against `.env.example` with `dotenv-safe` and reads `.env.<NODE_ENV>`.

Swagger is served at `/docs` (and `/docs-json`) only when `NODE_ENV` is `development`.
