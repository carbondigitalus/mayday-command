---
id: overview
sidebar_position: 1
title: API overview
---

The API serves 66 operations in ten groups. Each group has a page in this section, with every route, who may call it, its body and query fields and its success status. The descriptions come from the API's own OpenAPI document.

| Group                               | Operations |
| ----------------------------------- | ---------- |
| [Account](./account.md)             | 18         |
| [Verification](./verification.md)   | 3          |
| [MFA](./mfa.md)                     | 2          |
| [Organization](./organization.md)   | 9          |
| [Invitation](./invitation.md)       | 10         |
| [Team](./team.md)                   | 7          |
| [Tag](./tag.md)                     | 5          |
| [Ticket](./ticket.md)               | 5          |
| [Asset](./asset.md)                 | 1          |
| [Message Queue](./message-queue.md) | 6          |

## Conventions

- **No path prefix.** Routes are served from the root, such as `/ticket`. The base URL is wherever the API is deployed, and the portal reads it from `NEXT_PUBLIC_API_URL`.
- **Cookie authentication.** `POST /account/login` sets an httpOnly session cookie; send it with every request, and with credentials from a browser. See [Signing in and sessions](../accounts/signing-in.md).
- **Response envelope.** A successful response is `{ "data": … }`. Errors are not wrapped: they use Nest's standard shape of `statusCode`, `message` and `error`.
- **Validation.** Properties a route does not declare are stripped from the body.
- **Rate limits.** 120 requests per minute per client, and a strict limit on sensitive routes, which answer 429 with a `Retry-After` header. See [rate limits](../accounts/signing-in.md#rate-limits).
- **Role checks.** Each route lists who may call it. Some are narrowed further by the service, as described in each group's page.

## Status codes

| Code | Meaning in this API                                                                                                                                                                            |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400  | The body or query failed validation, or a rule refused the request (for example a wrong kind of role in an invitation).                                                                        |
| 401  | The session is missing, invalid, expired, or the account was deactivated or changed its password. See [sessions](../accounts/signing-in.md#the-session-cookie).                                |
| 403  | The role does not allow it, the email is not verified, a deactivated organization is read only, an emailed token is invalid, or a rule such as "an organization must keep at least one admin". |
| 404  | Not found, or not visible to the caller. Tickets and files you may not see answer the same 404 as ones that do not exist.                                                                      |
| 409  | A conflict: a duplicate unique value (a team code, a tag slug), setup already done, already a member, or a job a worker is running.                                                            |
| 413  | An uploaded file is over its size limit.                                                                                                                                                       |
| 415  | An uploaded file's contents are not an allowed type.                                                                                                                                           |
| 429  | Rate limited, locked out, or a code was requested too soon. Sent with `Retry-After` when the wait is known.                                                                                    |
| 500  | An unexpected error, including a database error the API does not recognize.                                                                                                                    |

A few database errors are translated rather than answered as 500: a field too long, an invalid format, a missing required field, a reference to a record that does not exist and a violated constraint answer 400, and a duplicate value answers 409.

## Swagger

When the API runs with `NODE_ENV=development` it serves interactive documentation at `/docs` and the raw OpenAPI document at `/docs-json`. They are not served in any other environment. `npm run docs:generate` in `apps/api` builds the API and writes the document to `apps/api/docs/openapi.json`.
