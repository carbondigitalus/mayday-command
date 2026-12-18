<div>
    <img src="_repo/logo.png" alt="Logo">
</div>
<br />

# Mayday Command

**Open-source help desk software for teams that run their own stack.**

A customer sends a Mayday. Your team picks it up, sees the full conversation, and knows who’s handling it. When the customer replies, the conversation continues on the same ticket.

Built by Carbon Digital.

> **Project status:** Early development. Tickets, teams, accounts, and email notifications work today. Incoming email, a public intake form, installation instructions, and the upgrade workflow are still planned.

## Why Mayday Command?

Support teams need an inbox they can work out of, a clear owner for every request, and a history they can pick up where someone else left off. Self-hosters need readable source, documented configuration, and upgrades they can review before applying.

Mayday Command is built around that everyday workflow. Your team can run it on its own infrastructure under the MIT license.

## What works today

- **Tickets** — Customers open tickets for their organization and follow them in the portal. Replies take file attachments, and staff can add internal notes that customers never see.
- **Status and ownership** — Statuses run from Open to Locked, with priority and type. Resolved and pending tickets close on their own after a week, and closed tickets lock after a month. Tickets are assigned to a department and a person, and a customer's reply reopens a waiting ticket.
- **Finding work** — Search and filters by status, priority, type, organization, department, assignee, and tag. Staff get **All Tickets**, **Department Tickets**, and **My Tickets** views, plus staff-only tags and a full history of every change.
- **Teams and access** — Platform admins and agents run the help desk. Organization admins and members are customers: admins see all of their organization's tickets, members see their own. Invitations, departments, and an admin area for accounts, departments, and tags.
- **Accounts and security** — Registration, login, password reset, email verification, and two-factor sign-in by emailed code.
- **Email notifications** — Short notices with a link to the ticket: a receipt when a ticket is created, a note when staff reply, an alert to the assignee when the customer replies or a ticket is assigned, and a message when a ticket is resolved or closed. Reply text is never sent by email.

## Architecture

Mayday Command is a TypeScript monorepo managed with [Turborepo](https://turbo.build/). The apps share a repository and share TypeScript contracts. Each app has its own build, runtime configuration, and deployment.

| App           | Stack                                | Role                                                                                          |
| ------------- | ------------------------------------ | --------------------------------------------------------------------------------------------- |
| `apps/api`    | [NestJS](https://nestjs.com/)        | Ticket data, permissions, and email notifications; incoming email and webhooks are planned    |
| `apps/portal` | [Next.js](https://nextjs.org/)       | Login and registration, agent workspace, and customer portal; a public intake form is planned |
| `apps/web`    | [Next.js](https://nextjs.org/)       | Public website                                                                                |
| `apps/docs`   | [Docusaurus](https://docusaurus.io/) | Documentation site                                                                            |

PostgreSQL holds the data, Redis runs the email queue, and S3-compatible storage holds attachments. Shared contracts and workspace tooling live under `packages/`. The portal's name, colors, fonts, and logos live in `packages/branding-config`, so a self-hosted portal can be rebranded in one place.

## Local development

`npm run docker:up` starts PostgreSQL, Redis, and S3-compatible storage locally, and `npm run docker:down` stops them. `npm run start:dev` runs the apps, and `npm run preflight` runs the formatting, lint, type, and test checks. Its integration tests start their own PostgreSQL, Redis, and storage with Docker, so Docker has to be running; they don't touch the development containers or their data. `npm run test:integration` runs only those. The [contributing guide](.github/contributing.md) covers setup in full.

The API's routes are documented in [apps/api/docs/openapi.json](apps/api/docs/openapi.json), an OpenAPI file that any Swagger viewer can open. While `npm run start:dev` is running, the API also serves it as Swagger UI at `/docs`, and as the raw file at `/docs-json`. These two routes exist only in development. To try a request there, sign in first with `POST /account/login`, since the session is a cookie. After changing a route, run `npm run docs:generate` in `apps/api` and commit the updated file. The unit tests fail while it's out of date.

## Self-hosting

The planned setup starts from a tagged source checkout. Deploy the API and portal separately, with their own ports and environment files. The API connects to PostgreSQL and holds the mail provider credentials. The portal is configured with the API URL. Native Node.js deployment is a first-class path, with Docker optional.

## Upgrades

The planned upgrade CLI will use Git release tags and record the exact commit installed. Before applying an upgrade, it will compare the installed files with that release and report any local changes, whether they were committed or left in the working tree.

If someone has edited, added, or removed files in the application source, the updater will list the affected paths and stop before replacing the release or running database migrations. Operators can then review their changes and decide how to carry them forward. Instance configuration, ticket data, and attachments will live outside the replaceable source checkout.

## Contributing

If you’re proposing a feature or a substantial change, start with a [GitHub issue](https://github.com/carbondigitalus/mayday-command/issues). Describe the workflow, who it affects, and where it breaks down today.

## Inspiration

[Frappe Helpdesk](https://github.com/frappe/helpdesk) and Intercom are reference points for the agent and customer experience.

## License

[MIT](license.md)
