---
id: security
sidebar_position: 4
title: Security
---

This page lists the security controls Mayday Command ships, what an operator who hosts it has to configure and run, and what is not done yet. Each control was checked against the code, by tests against throwaway databases, or in the repository's GitHub settings. The software is not itself certified, and compliance belongs to the organization that runs it.

The claims describe the code on the `main` branch on 2026-12-26, which includes changes made after v0.3.0 and ships in the next release. If you run an older release, upgrade first.

:::info Report a vulnerability
Report it privately through GitHub. Open the repository's [Security tab](https://github.com/carbondigitalus/mayday-command/security), choose **Report a vulnerability** and fill out the advisory form. Never open a public issue for one. See the [security policy](https://github.com/carbondigitalus/mayday-command/blob/main/.github/security.md).
:::

**On this page:** [Access control](#access-control), [Authentication](#authentication), [Data handling](#data-handling), [Privacy](#privacy), [Integrations](#integrations), [Audit history](#audit-history), [Development and release](#development-and-release), [What you configure and operate](#what-you-configure-and-operate), [Shared responsibility](#shared-responsibility), [How this maps to ISO/IEC 27001](#how-this-maps-to-isoiec-27001), [How this maps to NIST CSF 2.0](#how-this-maps-to-nist-csf-20), [Known limitations](#known-limitations) and [Reporting a vulnerability](#reporting-a-vulnerability).

## Access control

| Control                    | What it does                                                                                                                                                                                            | Learn more                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Four roles**             | `platform:admin` and `platform:agent` belong to the account. `organization:admin` and `organization:member` belong to a membership, so one account can hold different roles in different organizations. | [Roles and permissions](../accounts/roles.md)                                           |
| **Checked on every route** | Each route lists the roles allowed to call it, and the API checks them on the server. A route that lists none still needs a signed-in account.                                                          | [How a route is checked](../accounts/roles.md#how-a-route-is-checked)                   |
| **Least privilege**        | A new account has no platform role and no organization. A member sees only the tickets they requested, and an organization admin only those of their organizations.                                     | [Who sees which tickets](../tickets/permissions.md#who-sees-which-tickets)              |
| **Internal notes**         | Internal notes and their attachments are visible to platform admins and agents only. Customers cannot see them.                                                                                         | [Tickets: who can see and change what](../tickets/permissions.md)                       |
| **Access ends at once**    | The account is read again on every request. Deactivating an account, removing its role, or removing its membership ends access in the session it already has.                                           | [How a route is checked](../accounts/roles.md#how-a-route-is-checked)                   |
| **Last admin protected**   | The last platform admin cannot be removed or demoted, and an organization always keeps at least one admin. The checks lock the rows, so two requests at once cannot both succeed.                       | [Platform admin rules](../accounts/roles.md#platform-admin-rules)                       |
| **Files follow tickets**   | An attachment is shown only to someone who may see its ticket, and never from an internal note. The API answers 404 for a file you may not see, so IDs reveal nothing.                                  | [Downloading attachments](../tickets/attachments.md#seeing-and-downloading-attachments) |
| **Short-lived file links** | The storage bucket is private. A download redirects to a signed link that works for 5 minutes.                                                                                                          | [Files](../api/asset.md)                                                                |

## Authentication

| Control                 | What it does                                                                                                                                                                                                               | Learn more                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Passwords**           | Passwords are hashed with argon2 and must meet a strength rule. A password change or reset ends the sessions that existed before it.                                                                                       | [Passwords](../accounts/passwords.md)                              |
| **Lockout**             | The fifth wrong password locks the account for 15 minutes. Wrong passwords are counted before the comparison, so parallel guesses cannot get past the limit. Password change has its own counter.                          | [Lockout](../accounts/signing-in.md#lockout)                       |
| **Rate limits**         | Sign-in, registration, password and verification routes allow 10 requests a minute, then block the client for 15 minutes. Every other route allows 120 a minute.                                                           | [Rate limits](../accounts/signing-in.md#rate-limits)               |
| **Two-factor sign-in**  | A code emailed to the account: 6 digits, valid 10 minutes, 5 wrong guesses, a 60-second resend wait and 5 codes an hour. The check is skipped for `MFA_REVALIDATION_DAYS` (30 by default) after the last one, per account. | [Two-factor sign-in](../accounts/signing-in.md#two-factor-sign-in) |
| **Session cookie**      | The session is an encrypted token in an httpOnly cookie, with `Secure` and `SameSite=None` in production. State-changing requests from another origin are refused.                                                         | [The session cookie](../accounts/signing-in.md#the-session-cookie) |
| **Separate token keys** | Access, email verification, invitation, MFA challenge and password reset tokens each use their own secret and a type claim, so one kind cannot be used as another. Reset and verification links work once.                 | [Token types](../accounts/signing-in.md#token-types)               |
| **Emailed links**       | Links carry their token in a `token` query parameter, and the link's host comes from `PORTAL_URL`, never from the request.                                                                                                 | [Links and tokens](../email/notifications.md#links-and-tokens)     |

## Data handling

| Control                      | What it does                                                                                                                                                                                      | Learn more                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Secrets stay in**          | Password hashes, reset tokens, passcodes, attempt counters and lockout times are kept out of queries and out of every response. Checked across 15 routes.                                         | [Accounts](../api/account.md)                                    |
| **Secrets stay out of logs** | Passwords, tokens, codes and the session cookie are replaced with `[Redacted]` before anything is printed, in request bodies and in `token` query parameters.                                     | [Logging](services.md#logging)                                   |
| **Request checks**           | Request bodies are checked against a declared shape, and fields that are not declared are dropped. Path values that are not valid IDs answer 400. Database queries use bound parameters.          | [API overview](../api/overview.md)                               |
| **Upload checks**            | A file is typed by its contents, not its name. Only PNG, JPEG, PDF, plain text, JSON and Word files are accepted, up to 5 MB each and 5 per message. Logos are re-encoded as PNG.                 | [Attachments](../tickets/attachments.md#how-the-type-is-checked) |
| **Storage names**            | Every stored file gets a new random key, so a file name never reaches the path. HTML is stored and served as plain text.                                                                          | [Files](../organizations/files.md)                               |
| **Retention**                | Failed email jobs, which hold codes and links, are removed after 7 days by a daily job. Completed jobs are removed at once. An organization that is deleted is deactivated and becomes read only. | [Cleanup](../email/queue.md#cleanup)                             |

## Privacy

This section summarizes what the software does with personal data. [Privacy and personal data](privacy.md) has the full tables and the steps for answering a person's request. The claims were checked against the code on `main` on 2027-01-02, and like the rest of this page they include changes made after v0.3.0 that ship in the next release.

You host Mayday Command, so you decide why and how the data is used. The project never receives a copy, and a search of the API, portal and website code found no analytics or error-tracking service.

| Topic                   | What the software does                                                                                                                                                                                                                                                                                                                     | Learn more                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| **What is held**        | Accounts (name, email, optional phone, role, password hash, last sign-in times), invitations (the invited email), tickets, notes and replies, and attachments with their files in the storage bucket. Audit records hold account IDs and no names or emails.                                                                               | [What personal data is held](privacy.md#what-personal-data-is-held)                     |
| **Who can see it**      | A person in one organization cannot read another organization's tickets, members, invitations or files. A member sees only the tickets they requested. Organization admins also see member names and emails. Internal notes are for platform staff only.                                                                                   | [Who sees it](privacy.md#who-sees-it-and-how-long-it-is-kept)                           |
| **Retention defaults**  | Accounts, tickets, replies and attachments are kept, and there is no setting for how long. Deactivating an account removes nothing. Invitations expire after 7 days and their rows stay. Failed email jobs are removed after 7 days. The two-factor skip lasts `MFA_REVALIDATION_DAYS`, 30 by default. The audit history is kept for good. | [How long it is kept](privacy.md#who-sees-it-and-how-long-it-is-kept)                   |
| **Deletion**            | The application deactivates accounts and removes organization memberships. It cannot erase a person or delete a ticket, a message or an attachment. Those are SQL steps that the operator runs.                                                                                                                                            | [Answering a person's request](privacy.md#answering-a-persons-request)                  |
| **Remaining copies**    | The request log, which goes to the console and records ticket text and email addresses, failed email jobs until they expire, the operator's backups, the mail provider and the storage bucket.                                                                                                                                             | [Clearing other copies](privacy.md#clearing-other-copies)                               |
| **Integrations**        | The API sends data only to the database, queue, mail server and storage bucket the operator sets. Nothing is sent to the project or to another outside service.                                                                                                                                                                            | [Services](services.md)                                                                 |
| **Transactional email** | Every email goes through the operator's mail server or provider. A notification carries first names, the other person's full name, the ticket number and subject, the organization name and the inviter's name. It never carries the text of a message. The provider keeps its own copy under its own settings.                            | [What the software discloses](privacy.md#what-the-software-discloses)                   |
| **Operator control**    | The operator chooses where the data lives, how long logs, backups and provider copies are kept, and answers privacy requests. A platform admin can find, deactivate and remove the access of an account through the API.                                                                                                                   | [Finding what you hold about a person](privacy.md#finding-what-you-hold-about-a-person) |
| **Ticket exports**      | Not built. This waits on a decision about the feature, so a person's data is read from the database until then.                                                                                                                                                                                                                            | [Finding what you hold about a person](privacy.md#finding-what-you-hold-about-a-person) |

The review that produced these statements used ISO/IEC 27701, the standard for managing personal data, as guidance. The software is not certified against it, and this page does not claim it meets it. The results were recorded as four comments on [issue 66](https://github.com/carbondigitalus/mayday-command/issues/66), each with how to repeat it, and they are linked from [How this was checked](privacy.md#how-this-was-checked). Where the software falls short, the gaps are in [Known limitations](#known-limitations) under Data handling.

## Integrations

| Control                    | What it does                                                                                                                                                                                             | Learn more                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Fixed destinations**     | The API connects only to the database, queue, mail server and storage bucket the operator sets in the environment. It never requests a URL a user supplies.                                              | [Configuration](configuration.md)                              |
| **Startup check**          | The API refuses to start when a variable listed in its `.env.example` is missing, and names it. A check in the repository compares every app's code, typed variables and example file.                   | [Configuration](configuration.md)                              |
| **Database TLS**           | With `DB_SSL=true` the API connects over TLS and rejects a server whose certificate cannot be verified.                                                                                                  | [Services](services.md)                                        |
| **Outgoing email**         | Templates escape every value. The mailer refuses a subject or name with a line break, so a header cannot be injected. STARTTLS is used whenever the mail server offers it.                               | [Email queue](../email/queue.md)                               |
| **Safe rendering**         | The portal shows ticket text as Markdown with no raw HTML, opens links with `noopener noreferrer`, and its Content-Security-Policy allows images only from the portal, the API, storage and inline data. | [Portal pages](../overview/portal-pages.md)                    |
| **Duplicate actions**      | Simultaneous password resets, deactivations, invitations, admin changes and ticket timer sweeps each take effect once, and tests prove it.                                                               | [Testing](../development/testing.md)                           |
| **Inbound mail and OAuth** | Support mailboxes, mail callbacks and stored provider tokens are not built yet. Their controls are added with that work.                                                                                 | [Email notifications](../email/notifications.md#not-built-yet) |

## Audit history

The audit history records changes to who can do what. It is a table, `audit_event`, that the API only adds to.

| Control                     | What it does                                                                                                                                                                                                                 | Learn more                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **What is recorded**        | Account activated, deactivated, password changed, password reset and role changed. Organization invitation sent, accepted and revoked. Organization membership granted and removed.                                          | [Audit history table](services.md#audit-history-table) |
| **Who, what and when**      | Each event has the account that acted, the account affected, the organization if there is one, a time and details that belong to its type. The details are checked against a list of allowed fields and never hold a secret. | [Audit history table](services.md#audit-history-table) |
| **Written with the change** | An event is written in the same database transaction as the change it describes. If it cannot be written, the change does not happen.                                                                                        | [Audit history table](services.md#audit-history-table) |
| **Add only**                | Database triggers refuse every update, delete and truncate on the table, and it has no foreign keys, so deleting an account or an organization never changes its events.                                                     | [Audit history table](services.md#audit-history-table) |
| **Ticket history**          | Every change to a ticket is a ticket event: who changed what, from which value to which, and when. The API never edits an event. No actor means the system did it.                                                           | [History](../tickets/history.md)                       |

Events for email changes, MFA changes, ticket exports and ticket deletions are defined, and nothing writes them yet because those actions don't exist yet. **Not recorded:** sign-ins and lockouts, team changes, and an organization being deactivated. There is no screen or route that reads the audit history yet. Read the table with SQL, and keep it in your backups.

Other records are plain output, not a tamper-resistant history. The request log names the route and what was sent, and warnings record refused and failed actions. Failed email jobs are logged by name, ID, attempt and error, never their data.

## Development and release

| Control                   | What it does                                                                                                                                                                                                                                         | Learn more                                                |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Pull request checks**   | Every pull request to `main` runs, in order: a dependency review that fails on high-severity findings, a secret scan of its commits, the environment variable check, format, lint, typecheck, unit tests, end-to-end tests and build.                | [Scripts and checks](scripts.md)                          |
| **Protected `main`**      | A repository ruleset blocks deleting and force-pushing `main`, and requires up-to-date branches, passing checks, no high-severity code scanning alerts and at least 80% test coverage. It has no bypass.                                             | [Contributing](../development/contributing.md)            |
| **Scanning**              | CodeQL scans the code. Dependabot raises alerts and opens pull requests for security updates. Secret scanning with push protection blocks a push that contains a known secret format.                                                                | [Scripts and checks](scripts.md)                          |
| **Pre-flight**            | Before a change is ready, the maintainer runs a fuller set: `npm audit`, integration tests against throwaway databases, accessibility tests, SonarQube and a ZAP baseline scan. These run on a maintainer's machine, not in the pull request checks. | [Testing](../development/testing.md#pre-flight)           |
| **Regression tests**      | Security behavior has its own tests: access ending when a role or membership is removed, lockouts, simultaneous requests, and the audit table refusing changes.                                                                                      | [Testing](../development/testing.md)                      |
| **Separate environments** | Each environment reads its own `.env.<NODE_ENV>` file, and `.env` files are never committed. Integration tests refuse any database, queue or bucket that is not a test one, and never read real `.env` files.                                        | [Which file is read](configuration.md#which-file-is-read) |
| **Tagged releases**       | Releases are Git tags such as `v0.3.0`. The upgrade command never replaces a file the operator changed, and it prints how to go back.                                                                                                                | [Upgrades](../deployment/upgrades.md)                     |

### Dependabot and GitHub scanning

These are turned on in the repository settings:

- **Dependabot alerts** for vulnerable dependencies.
- **Dependabot security updates**, which open a pull request that raises a vulnerable dependency to a patched version.
- **Secret scanning** with **push protection**, which blocks a push that contains a known secret format.

The repository has no `dependabot.yaml`, so Dependabot does not open routine version-update pull requests. Only security updates are automatic. The dependency review has six documented exceptions, all in `domutils` in the documentation site's build tooling; see the [security policy](https://github.com/carbondigitalus/mayday-command/blob/main/.github/security.md).

### Fixing a vulnerability

The pull request that fixes a vulnerability is its remediation record. It states:

- the **advisory ID**, such as a GHSA or CVE number,
- the **affected workspaces**, such as `apps/api` or `packages/utils`,
- the **patched versions** of the dependency, or the fixed version of Mayday Command,
- the **release that ships the fix**.

After the pull request merges, check that the Dependabot alert shows as fixed and that the advisory's affected-versions range points at the shipping release. If an alert stays open, the fix did not reach every workspace that uses the package. Find the workspace that still resolves the old version and fix it before closing the work. Operators then upgrade with the [upgrade command](../deployment/upgrades.md).

## What you configure and operate

Mayday Command is installed and run by the operator. The project provides the application and its documentation. Its scope ends at the application: the servers, network, services and people around it are yours.

| Area                    | The software provides                                                             | The operator does                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Hosting**             | A Node.js app, PostgreSQL, Redis and S3-compatible storage                        | Chooses and secures the servers and network, applies TLS, and keeps the operating system current.                                          |
| **Encrypted links**     | TLS to PostgreSQL with `DB_SSL=true`, and STARTTLS when the mail server offers it | Turns on `DB_SSL`, puts TLS in front of the API and the portal, and keeps Redis and the mail server on a private or encrypted network.     |
| **Secrets**             | A startup check for missing variables, and separate secrets for each token type   | Sets long random secrets in each environment's own `.env` file, never reuses them across environments, and rotates them when people leave. |
| **Production access**   | Scoped roles, lockouts and rate limits for people using the app                   | Controls who can reach the servers, database, storage and `.env` files, and removes access when people leave.                              |
| **Database owner**      | An audit table that refuses updates, deletes and truncates                        | Guards the credentials of the database user that owns the table, since it can drop the triggers. The API usually connects as that user.    |
| **Backups**             | Nothing; the data is in PostgreSQL and the storage bucket                         | Backs up both, including `audit_event`, before each upgrade and on a schedule, and tests a restore.                                        |
| **Monitoring and logs** | Request and warning logs, and a failed-jobs view in the message queue             | Collects, keeps and protects the logs, watches the services, and sets alerts. Rate-limit counters live in each API process's memory.       |
| **Uploads**             | Type, size and count checks                                                       | Adds malware scanning if the install needs it.                                                                                             |
| **Access reviews**      | Roles per account and organization, and the audit history                         | Reviews who holds which role, and removes access that is no longer needed.                                                                 |
| **Incidents**           | Private vulnerability reporting and a fix and release process                     | Decides who responds, how customers are told, and records what happened.                                                                   |
| **Updates**             | Tagged releases and the [upgrade command](../deployment/upgrades.md)              | Upgrades on a schedule, so fixed vulnerabilities are not left in place.                                                                    |
| **Evidence**            | Ticket events, the audit history, release notes and this documentation            | Keeps its own evidence for an auditor: access reviews, change records, logs, backups and incident reports.                                 |

## Shared responsibility

Mayday Command is software. You run it on servers, a network and cloud services, and a hosting provider controls part of those. [ISO/IEC 27017](https://www.iso.org/standard/27017) is the standard that gives security guidance for cloud services, for the providers and for their customers. This page uses it as a source of guidance only. The project has not been assessed against ISO/IEC 27017 and does not claim to meet it.

The application decides who can do what inside Mayday Command. Everything beneath it is yours and your host's.

| Layer                          | Mayday Command                                                                                                                                                                                                                                                                                                             | You and your host                                                                                                                                                                                 |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Application permissions**    | Roles, sessions, lockouts, rate limits, the audit history and signed file links, as described under [Access control](#access-control) and [Authentication](#authentication).                                                                                                                                               | Decide who gets which role, review the roles regularly, and decide who can reach the API and the portal at all.                                                                                   |
| **Network**                    | The API trusts two proxy hops for a client's address (`trust proxy` 2), so its rate limits follow the client address your proxies pass on. The portal sends no HSTS header ([#182](https://github.com/carbondigitalus/mayday-command/issues/182)).                                                                         | Build the proxy chain so the real client address arrives, end TLS in front of the API and the portal, and set HSTS for the portal.                                                                |
| **Data services**              | PostgreSQL over TLS with `DB_SSL=true`, and a private storage bucket reached through links that last 5 minutes. The app does not require TLS to Redis ([#180](https://github.com/carbondigitalus/mayday-command/issues/180)) or to the mail server ([#181](https://github.com/carbondigitalus/mayday-command/issues/181)). | Decide which hosts can reach PostgreSQL, Redis and storage, secure and update them, and back them up.                                                                                             |
| **Platform and cloud account** | Nothing.                                                                                                                                                                                                                                                                                                                   | The operating system, the container or virtual machine platform, the cloud account and its console, and the people who have access to them. The host's own part is set by your agreement with it. |

### Recommendations

**Keep PostgreSQL on a private network.**

- Give it no public address. Allow connections only from the hosts that run the API, through a private network, firewall or security group.
- Set `DB_SSL=true`, so the API connects over TLS and rejects a server whose certificate cannot be verified.
- Treat Redis the same way: private only, with a password, because the app cannot use TLS to it yet. Keep the storage bucket private too.
- Do not use the bundled `docker-compose.yaml` in production. It is the local development stack. It publishes the database, Redis and storage ports on the host, and its default passwords are `postgres`, `redis` and `rustfsadmin`.

**Restrict cloud admin access.**

- Give each person a named account on the cloud or hosting platform with the fewest permissions their work needs, turn on multi-factor sign-in, and remove the account when they leave. Share no root credentials.
- Limit who can read or change the environment files and secrets, and keep them in the platform's secret store where it has one.
- Guard the credentials of the database user that owns `audit_event`, because it can drop the audit triggers. The API needs permission to create tables, functions and triggers when it starts, so it cannot run as a read-only user; keep people's own database logins separate from the API's.
- Turn on the provider's audit log of console and API actions, and keep it where the people it describes cannot edit it.

**Monitor the infrastructure.**

- Collect and keep the API's logs somewhere the people they describe cannot edit. Ticket subjects, ticket text and email addresses appear in them ([#183](https://github.com/carbondigitalus/mayday-command/issues/183)), so limit who can read them.
- Alert on server errors, bursts of 429 answers and failed email jobs. The message queue's failed-jobs view lists those; see [Staff tools](../email/queue.md#staff-tools).
- Watch PostgreSQL, Redis and storage for availability, disk space and backup success, and watch certificate expiry.
- Rate-limit counters live in each API process's memory and start again on a restart, so they do not replace limits at your proxy.

For setup, [Self-hosting](../deployment/self-hosting.md) will hold the installation guide, but it is a plan page for now. Until it is written, [Local development](../development/local-development.md) shows what the services and apps need, [Configuration](configuration.md) lists every variable, [Services, database and logging](services.md) describes the services, and [Upgrades](../deployment/upgrades.md) covers updating.

## How this maps to ISO/IEC 27001

The controls above were checked against the application-level controls of ISO/IEC 27001:2022 Annex A. Each area was checked by reading the code, running targeted tests against throwaway databases, and reading the repository's GitHub settings, and the result was recorded on a public issue. The mapping covers the software only. It is not a certification and not an audit, and it says nothing about how an operator runs the servers, people or processes around it. Controls that depend on the operator are on the list above. Guidance for operators and hosting providers is in [Shared responsibility](#shared-responsibility).

| Area                    | Annex A controls                     | Where it was checked                                                                                                     |
| ----------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Access control          | A.5.15–A.5.18, A.8.2, A.8.3          | [Issue 63, isolation](https://github.com/carbondigitalus/mayday-command/issues/63#issuecomment-8086619491)               |
| Authentication          | A.8.5                                | [Issue 63, authentication](https://github.com/carbondigitalus/mayday-command/issues/63#issuecomment-8086827615)          |
| Configuration and TLS   | A.8.9, A.8.24                        | [Issue 63, configuration](https://github.com/carbondigitalus/mayday-command/issues/63#issuecomment-8087206270)           |
| Data handling           | A.8.10–A.8.12                        | [Issue 63, data handling and audit](https://github.com/carbondigitalus/mayday-command/issues/63#issuecomment-8097888154) |
| Audit history           | A.8.15–A.8.17                        | [Issue 63, data handling and audit](https://github.com/carbondigitalus/mayday-command/issues/63#issuecomment-8097888154) |
| Integrations and input  | A.8.26–A.8.28                        | [Issue 63, input and integrations](https://github.com/carbondigitalus/mayday-command/issues/63#issuecomment-8108282399)  |
| Development and release | A.8.8, A.8.25, A.8.29, A.8.31–A.8.33 | [Issue 63, process controls](https://github.com/carbondigitalus/mayday-command/issues/63#issuecomment-8108849350)        |

## How this maps to NIST CSF 2.0

The same controls were mapped to the six functions of the [NIST Cybersecurity Framework 2.0](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf): Govern, Identify, Protect, Detect, Respond and Recover. The [NIST CSF 2.0 profile](nist-csf.md) records, for each outcome, what the project does today (the Current Profile), what it should do next (the Target Profile) and the issue that closes each gap. It is guidance, not a certification or an assessment, and it covers the software and the project's own practice. What the operator owns is marked there and in [What you configure and operate](#what-you-configure-and-operate).

| Section of this page                                  | Where it feeds the profile                                                                                                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Access control, Authentication                        | Protect: identities, authentication and access permissions (PR.AA)                                                                                                                                     |
| Data handling, Integrations                           | Protect: data security and network protection (PR.DS, PR.IR). Identify: data flows and the data inventory (ID.AM-03, ID.AM-07)                                                                         |
| Audit history                                         | Detect: monitoring of activity (DE.CM-03). Protect: log records (PR.PS-04)                                                                                                                             |
| Development and release                               | Govern: supply chain (GV.SC). Protect: configuration and secure development (PR.PS). Identify: vulnerabilities, changes and exceptions (ID.RA). Respond and Recover: fixes and releases (RS.MI, RC.RP) |
| What you configure and operate, Shared responsibility | Govern: roles and responsibilities (GV.RR-02, GV.SC-02), and the outcomes the operator owns                                                                                                            |

## Known limitations

These were found while checking the controls. Each is filed as an issue, and none changes what the sections above claim.

**Access control**

- Tests for an open session ending when an account is deactivated or a staff role is removed. The behavior was verified by hand. [#177](https://github.com/carbondigitalus/mayday-command/issues/177)

**Authentication**

- Sign-in, password reset and registration answer differently for an email that has an account, so they reveal whether one exists. [#178](https://github.com/carbondigitalus/mayday-command/issues/178)
- Logging out clears the cookie but does not revoke the token, so a copied cookie works until it expires or the password changes. [#179](https://github.com/carbondigitalus/mayday-command/issues/179)
- The two-factor check is skipped per account for `MFA_REVALIDATION_DAYS`, not per device. This is a decision: tracking IP address, browser or operating system would add personal data, so it is left until it is needed.

**Data handling**

- The request log records ticket subjects, ticket text and email addresses. [#183](https://github.com/carbondigitalus/mayday-command/issues/183)
- Ticket subjects and names accept line breaks and have no length limit, and a line break in a subject makes the emails about that ticket fail. [#186](https://github.com/carbondigitalus/mayday-command/issues/186)
- The admin account search does not validate its query. [#187](https://github.com/carbondigitalus/mayday-command/issues/187)
- An email address and a phone number cannot be corrected, and staff cannot edit another person's account. [#192](https://github.com/carbondigitalus/mayday-command/issues/192)
- There is no way to erase a person in the application, or to delete a ticket, a message or an attachment. Accounts are only deactivated. [#193](https://github.com/carbondigitalus/mayday-command/issues/193), [#194](https://github.com/carbondigitalus/mayday-command/issues/194)
- Invitations are never deleted, so the invited emails stay forever. [#195](https://github.com/carbondigitalus/mayday-command/issues/195)
- Creating an invitation returns the sender's whole account record. [#191](https://github.com/carbondigitalus/mayday-command/issues/191)

**Integrations**

- The job queue's Redis connection cannot use TLS. [#180](https://github.com/carbondigitalus/mayday-command/issues/180)
- An operator cannot require TLS for outgoing email. [#181](https://github.com/carbondigitalus/mayday-command/issues/181)
- The portal does not send an HSTS header. [#182](https://github.com/carbondigitalus/mayday-command/issues/182)

**Audit history**

- Deactivating an organization is not recorded. [#184](https://github.com/carbondigitalus/mayday-command/issues/184)
- Sign-ins and lockouts are not recorded. [#209](https://github.com/carbondigitalus/mayday-command/issues/209)
- No screen or route reads the audit history, so it is read with SQL. [#210](https://github.com/carbondigitalus/mayday-command/issues/210)

**Development and release**

- The upgrade guide has no backup step. [#188](https://github.com/carbondigitalus/mayday-command/issues/188)
- The results of the maintainer's pre-flight run (integration, accessibility, `npm audit`, SonarQube and ZAP) are not kept anywhere, so the repository holds no record that they ran. [#207](https://github.com/carbondigitalus/mayday-command/issues/207)
- Nobody is named as the security owner, and nobody is named to cover for them. [#197](https://github.com/carbondigitalus/mayday-command/issues/197)
- There is no written security policy with an approver, a review cadence, a risk tolerance or a severity scheme. [#198](https://github.com/carbondigitalus/mayday-command/issues/198)
- Vulnerability reports have no response targets or disclosure timeline, and there is no patch release path. [#199](https://github.com/carbondigitalus/mayday-command/issues/199)
- There is no incident playbook. [#200](https://github.com/carbondigitalus/mayday-command/issues/200)
- On 2027-01-02, 11 of the 14 open Dependabot alerts had no recorded decision. [#201](https://github.com/carbondigitalus/mayday-command/issues/201)
- The organization does not require two-factor sign-in, Secret Scan is not a required check, the default Actions token can write, and release tags are not protected. [#202](https://github.com/carbondigitalus/mayday-command/issues/202)
- There are no routine dependency version updates. [#203](https://github.com/carbondigitalus/mayday-command/issues/203)
- The API declares three dependencies it never imports: `mongodb`, `axios` and `slugify`. [#204](https://github.com/carbondigitalus/mayday-command/issues/204)
- Two Docker images in `docker-compose.yaml` are not pinned to a version. [#205](https://github.com/carbondigitalus/mayday-command/issues/205)
- Releases have no software bill of materials, and no list names the outside services the project and an install depend on. [#206](https://github.com/carbondigitalus/mayday-command/issues/206)
- There is no threat model. [#208](https://github.com/carbondigitalus/mayday-command/issues/208)

**Operations**

- The API has no health route for an operator to watch. [#211](https://github.com/carbondigitalus/mayday-command/issues/211)
- There is no guide to restoring PostgreSQL and the attachments bucket. [#212](https://github.com/carbondigitalus/mayday-command/issues/212)
- The docs do not say how to encrypt data at rest. [#213](https://github.com/carbondigitalus/mayday-command/issues/213)

## Reporting a vulnerability

Vulnerabilities are reported privately through GitHub, never in a public issue. Open the repository's [Security tab](https://github.com/carbondigitalus/mayday-command/security), choose **Report a vulnerability** and fill out the advisory form. Only the reporter and the maintainers see it until the fix ships. The steps are in the [security policy](https://github.com/carbondigitalus/mayday-command/blob/main/.github/security.md).

Security fixes go to the latest release, so upgrade to it to receive them.
