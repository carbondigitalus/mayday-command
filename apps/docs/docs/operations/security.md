---
id: security
sidebar_position: 4
title: Security and SOC 2
---

This page describes what Mayday Command provides and how the maintainers handle security, so an operator can use it as input to their own SOC 2 controls. The software is not itself SOC 2 certified. Compliance belongs to the organization that runs it, and the [operator's duties](#what-the-operator-owns) are listed at the end.

## Access control

Access is scoped by role, and every route lists the roles allowed to call it.

- **Four roles.** `platform:admin` and `platform:agent` belong to the account. `organization:admin` and `organization:member` belong to a membership, so one account can hold different roles in different organizations. See [Roles and permissions](../accounts/roles.md).
- **Least privilege by default.** A new account has no platform role and no organization. A member sees only the tickets they requested, and an organization admin only those of their organizations; see [who can see and change what](../tickets/permissions.md).
- **The last platform admin cannot be removed or demoted.**
- **Sign-in protection.** Passwords lock after 5 wrong attempts for 15 minutes, sensitive routes are rate limited, and two-step sign-in is available. See [Signing in](../accounts/signing-in.md) and [MFA](../api/mfa.md).

## Reporting a vulnerability

Vulnerabilities are reported privately through GitHub, never in a public issue. Open the repository's Security tab, choose **Report a vulnerability** and fill out the advisory form. Only the reporter and the maintainers see it until the fix ships. The steps are in the [security policy](https://github.com/carbondigitalus/mayday-command/blob/main/.github/security.md).

## Dependabot and GitHub scanning

These are turned on in the repository settings:

- **Dependabot alerts** for vulnerable dependencies.
- **Dependabot security updates**, which open a pull request that raises a vulnerable dependency to a patched version.
- **Secret scanning** with **push protection**, which blocks a push that contains a known secret format.

The repository has no `dependabot.yaml`, so Dependabot does not open routine version-update pull requests. Only security updates are automatic.

## Pull request scanning

Every pull request to `main` runs the [pre-flight checks](scripts.md), starting with a dependency review that fails on high-severity findings in new or changed dependencies. Extending these checks (committed secrets, risky code patterns and which checks block a merge) is tracked in [issue 44](https://github.com/carbondigitalus/mayday-command/issues/44).

## Fixing a vulnerability

The pull request that fixes a vulnerability is its remediation record. It states:

- the **advisory ID**, such as a GHSA or CVE number,
- the **affected workspaces**, such as `apps/api` or `packages/utils`,
- the **patched versions** of the dependency, or the fixed version of Mayday Command,
- the **release that ships the fix**.

After the pull request merges, check that the Dependabot alert shows as fixed and that the advisory's affected-versions range points at the shipping release. If an alert stays open, the fix did not reach every workspace that uses the package. Find the workspace that still resolves the old version and fix it before closing the work. Operators then upgrade with the [upgrade command](../deployment/upgrades.md).

## Audit events

### What is recorded

| Record                     | Where                                  | What it holds                                                                                            |
| -------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Ticket events              | The database, one row per change       | Who changed what, from which value to which, and when. Never edited. No actor means the system did it.   |
| Request log                | The API's output                       | Every HTTP request with its method, URL and body. Passwords, tokens and codes are redacted before print. |
| Refused and failed actions | The API's output, as warnings          | Examples: an organization or ticket tag not found, or an attempt to remove an organization's last admin. |
| Failed email jobs          | The API's output and the message queue | Job name, ID, attempt and error, never the job's data.                                                   |

The ticket events are `created`, `status-changed`, `priority-changed`, `type-changed`, `team-changed`, `team-archived`, `account-changed`, `ticket-tag-added` and `ticket-tag-removed`. See [History and ticket tags](../tickets/history.md). The logging rules are in [Services, database and logging](services.md#logging).

### What is not recorded

There is no stored audit trail yet for sign-ins, role changes, account activation, organization or team changes, or admin actions. For these, an operator relies on the request log, which names the route and what was sent but is plain output, not a tamper-resistant record. Keep it somewhere that cannot be edited by the people it describes.

## What the operator owns

Mayday Command is installed and run by the operator. The project provides the application and its documentation; the rest is the operator's.

| Area              | The software provides                                                 | The operator does                                                                                                |
| ----------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Hosting           | A Node.js app, PostgreSQL, Redis and S3-compatible storage            | Chooses and secures the servers and network, backs up data, applies TLS, and keeps the operating system current. |
| Production access | Scoped roles, lockouts and rate limits for people using the app       | Controls who can reach the servers, database, storage and `.env` files, removes access when people leave.        |
| Monitoring        | Request and warning logs, and a failed-jobs view in the message queue | Collects and keeps the logs, watches the services, and sets alerts.                                              |
| Incidents         | Private vulnerability reporting and a fix and release process         | Decides who responds, how customers are told, and records what happened.                                         |
| Updates           | Tagged releases and the [upgrade command](../deployment/upgrades.md)  | Upgrades on a schedule, so fixed vulnerabilities are not left in place.                                          |
| Evidence          | Ticket events, release notes and this documentation                   | Keeps its own evidence for an auditor: access reviews, change records, logs, backups and incident reports.       |
