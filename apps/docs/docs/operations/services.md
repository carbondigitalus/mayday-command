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

PostgreSQL through TypeORM. Every time the API starts, the schema is **synchronized from the entities**, and then any migration in `apps/api/src/migrations` that hasn't run yet is applied. The one exception to synchronizing is the [audit history table](#audit-history-table), which only its migration creates. Migrations for the other tables, and a guide for self-hosters, are planned.

There are 12 entities in `apps/api/src/database`:

| Entity          | Holds                                                  |
| --------------- | ------------------------------------------------------ |
| `Account`       | People who sign in, with their optional platform role. |
| `Asset`         | Uploaded files: logos and ticket attachments.          |
| `AuditEvent`    | The audit history. It can only be added to.            |
| `Invitation`    | Offers of a role, with status and expiry.              |
| `Membership`    | An account's role in one organization.                 |
| `MFAChallenge`  | Pending two-factor sign-in codes.                      |
| `Organization`  | Customers.                                             |
| `Team`          | Teams of platform staff.                               |
| `Ticket`        | Tickets.                                               |
| `TicketEvent`   | A ticket's history.                                    |
| `TicketMessage` | Replies and internal notes, with their attachments.    |
| `TicketTag`     | Staff-only ticket labels.                              |

```mermaid
erDiagram
    Account ||--o{ Membership : has
    Organization ||--o{ Membership : has
    Organization ||--o{ Ticket : owns
    Account ||--o{ Ticket : requests
    Account }o--o{ Team : "belongs to"
    Team ||--o{ Ticket : "is assigned"
    Ticket }o--o{ TicketTag : "labelled with"
    Ticket ||--o{ TicketMessage : holds
    Ticket ||--o{ TicketEvent : records
    TicketMessage }o--o{ Asset : attaches
    Organization }o--o| Asset : "has logo"
    Account ||--o{ Invitation : sends
    Organization ||--o{ Invitation : "is offered in"
    Account ||--o{ MFAChallenge : "is challenged by"
```

`AuditEvent` is not in the diagram because it has no relations.

At start-up, an install coming from v0.1.0 has its old membership table copied into `Membership` rows once, in one transaction, and the old table renamed so it is never copied again.

`DB_SSL=true` connects over TLS and rejects a server whose certificate cannot be verified.

### Audit history table

`audit_event` holds one row for each audit event: its ID, type, the account that acted, the account affected, the organization if there is one, the time, and details that belong to that type of event. The API writes an event in the same transaction as each change to roles, account activation, passwords and organization invitations and memberships. See [Security](security.md#audit-history) for the list, and for what is not recorded.

- **No foreign keys.** Deleting an account or an organization leaves its events in place, with the old IDs.
- **Add only.** Database triggers refuse every `UPDATE`, `DELETE` and `TRUNCATE` on the table, including from the user that owns it.
- **Lookups.** It is indexed by organization and by affected account, each in time order.

The triggers protect against changes made through ordinary statements. A database superuser, or the user that owns the table, can still drop the triggers or the table, and the API usually connects as the owner. Restrict who holds those credentials, and include the table in your backups.

## Scheduled work

| When                    | What                                                                                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every hour, on the hour | The [ticket timers](../tickets/lifecycle.md): auto-close resolved and pending tickets, lock closed ones. Every API instance fires it, and a Postgres advisory lock lets only one do the work. |
| Every day at 3 AM       | Removes failed email jobs older than 7 days. See [Delivery, retries and the queue](../email/queue.md#cleanup).                                                                                |

## Logging

The API has one logger. Production prints `error`, `warn` and `log`; every other environment also prints `debug` and `verbose`.

Every HTTP request is logged with its method, URL and body, and the logger **redacts** secrets before printing. It does not redact ordinary content, so ticket subjects, ticket text and email addresses appear in the log; see [Security](security.md#known-limitations) and [Privacy and personal data](privacy.md#clearing-other-copies).

The redacted values are:

- Keys whose values are never logged, at any depth and in any letter case: `accessToken`, `codeHash`, `currentPassword`, `emailVerificationToken`, `invitationToken`, `mfaChallengeToken`, `mfaToken`, `oneTimePasscode`, `password`, `passwordConfirm`, `passwordResetToken` and `token`.
- The value of a `token` query parameter, in full URLs and bare request paths alike. This is why emailed tokens always travel in that parameter.

Failed email jobs are logged by name, ID, attempt and error, never their data.
