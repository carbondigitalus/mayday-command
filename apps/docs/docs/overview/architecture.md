---
id: architecture
sidebar_position: 2
title: Architecture
---

Mayday Command is a TypeScript monorepo managed with [Turborepo](https://turbo.build/) and npm workspaces. The apps share one repository and share TypeScript contracts. Each app has its own build, runtime configuration and deployment.

## Apps

| App           | Stack                                | Role                                                                                                  |
| ------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `apps/api`    | [NestJS](https://nestjs.com/)        | Ticket data, permissions and email notifications. Incoming email and webhooks are planned.            |
| `apps/portal` | [Next.js](https://nextjs.org/)       | Login and registration, the agent workspace and the customer portal. A public intake form is planned. |
| `apps/web`    | [Next.js](https://nextjs.org/)       | The public website. It does not use the API.                                                          |
| `apps/docs`   | [Docusaurus](https://docusaurus.io/) | This documentation site. It does not use the API.                                                     |

## Services

PostgreSQL holds the data. Redis runs the email queue. S3-compatible storage holds attachments and organization logos.

```mermaid
flowchart LR
    Browser["Browser"] --> Portal["Portal (Next.js)"]
    Portal -->|"HTTP, session cookie"| API["API (NestJS)"]
    API --> Postgres[("PostgreSQL")]
    API -->|"queues email jobs"| Redis[("Redis")]
    Redis -->|"worker in the API sends them"| Mail["Mail server (SMTP)"]
    API --> Storage[("S3-compatible storage")]
    Browser -.->|"signed download link"| Storage
```

- The portal talks to the API over HTTP. The session is an `httpOnly` cookie that the API sets.
- Email is sent through a queue. The API adds a job for each email, and a worker in the API sends it, so a slow or failing mail server never holds up a request.
- Attachments and logos are stored under keys the API generates. A download is a short-lived signed link, so the file comes straight from storage.

## Shared packages

Shared contracts and workspace tooling live under `packages/`:

| Package                      | Contents                                                                    |
| ---------------------------- | --------------------------------------------------------------------------- |
| `packages/utils`             | Enums, constants, DTOs and validation schemas that the API and portal share |
| `packages/a11y-testing`      | Accessibility test helpers for the portal and website                       |
| `packages/branding-config`   | The portal's name, colors, fonts and logos, in one place to rebrand it      |
| `packages/eslint-config`     | Shared ESLint configuration                                                 |
| `packages/jest-config`       | Shared Jest configuration                                                   |
| `packages/prettier-config`   | Shared Prettier configuration                                               |
| `packages/typescript-config` | Shared TypeScript configuration, and the types for each app's environment   |
