---
id: services
sidebar_position: 2
title: Services, database and logging
---

## Local services

`npm run docker:up` starts the services the API needs, from `docker-compose.yaml`, and `npm run docker:down` stops them. Their data is kept in named volumes.

| Service       | Image                   | Ports                                            | Purpose                                                            |
| ------------- | ----------------------- | ------------------------------------------------ | ------------------------------------------------------------------ |
| `postgres`    | `postgres:17-alpine`    | `DB_PORT`, default 5432                          | The database. A healthcheck waits for it to accept logins.         |
| `redis`       | `redis:8-alpine`        | `DB_QUEUE_PORT`, default 6379                    | The email queue, with append-only persistence and a password.      |
| `rustfs`      | `rustfs/rustfs:latest`  | `STORAGE_PORT` 9000, `STORAGE_CONSOLE_PORT` 9001 | S3-compatible file storage and its web console.                    |
| `rustfs-init` | `amazon/aws-cli:latest` |                                                  | Runs once: creates the bucket `STORAGE_BUCKET` (default `mayday`). |

The compose file reads the same variable names as the API, with defaults, so a developer's settings and the containers agree. It is for development; see [Self-hosting](../deployment/self-hosting.md) for what is planned for a real install.

## Ports

| App    | Port                                             |
| ------ | ------------------------------------------------ |
| API    | `PORT` from its environment file (3000 if unset) |
| Portal | 3000                                             |
| Web    | 3010                                             |
| Docs   | 3020                                             |

## Database

PostgreSQL through TypeORM. The schema is **synchronized from the entities** every time the API starts: there are no migration files yet, and a migration workflow and a guide for self-hosters are planned.

There are 11 entities in `apps/api/src/database`:

| Entity          | Holds                                                  |
| --------------- | ------------------------------------------------------ |
| `Account`       | People who sign in, with their optional platform role. |
| `Asset`         | Uploaded files: logos and ticket attachments.          |
| `Department`    | Teams of platform staff.                               |
| `Invitation`    | Offers of a role, with status and expiry.              |
| `Membership`    | An account's role in one organization.                 |
| `MFAChallenge`  | Pending two-factor sign-in codes.                      |
| `Organization`  | Customers.                                             |
| `Tag`           | Staff-only ticket labels.                              |
| `Ticket`        | Tickets.                                               |
| `TicketEvent`   | A ticket's history.                                    |
| `TicketMessage` | Replies and internal notes, with their attachments.    |

```mermaid
erDiagram
    Account ||--o{ Membership : has
    Organization ||--o{ Membership : has
    Organization ||--o{ Ticket : owns
    Account ||--o{ Ticket : requests
    Account }o--o{ Department : "belongs to"
    Department ||--o{ Ticket : "is assigned"
    Ticket }o--o{ Tag : "labelled with"
    Ticket ||--o{ TicketMessage : holds
    Ticket ||--o{ TicketEvent : records
    TicketMessage }o--o{ Asset : attaches
    Organization }o--o| Asset : "has logo"
    Account ||--o{ Invitation : sends
    Organization ||--o{ Invitation : "is offered in"
    Account ||--o{ MFAChallenge : "is challenged by"
```

At start-up, an install coming from v0.1.0 has its old membership table copied into `Membership` rows once, in one transaction, and the old table renamed so it is never copied again.

`DB_SSL=true` connects over TLS and rejects a server whose certificate cannot be verified.

## Scheduled work

| When                    | What                                                                                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every hour, on the hour | The [ticket timers](../tickets/lifecycle.md): auto-close resolved and pending tickets, lock closed ones. Every API instance fires it, and a Postgres advisory lock lets only one do the work. |
| Every day at 3 AM       | Removes failed email jobs older than 7 days. See [Delivery, retries and the queue](../email/queue.md#cleanup).                                                                                |

## Logging

The API has one logger. Production prints `error`, `warn` and `log`; every other environment also prints `debug` and `verbose`.

Every HTTP request is logged with its method, URL and body, and the logger **redacts** secrets before printing:

- Keys whose values are never logged, at any depth and in any letter case: `accessToken`, `codeHash`, `currentPassword`, `emailVerificationToken`, `invitationToken`, `mfaChallengeToken`, `mfaToken`, `oneTimePasscode`, `password`, `passwordConfirm`, `passwordResetToken` and `token`.
- The value of a `token` query parameter, in full URLs and bare request paths alike. This is why emailed tokens always travel in that parameter.

Failed email jobs are logged by name, ID, attempt and error, never their data.
