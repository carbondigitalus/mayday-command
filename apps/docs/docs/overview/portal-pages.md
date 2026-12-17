---
id: portal-pages
sidebar_position: 5
title: Every portal page
---

Every page of the portal, with what it is for and where it is described. Pages under Signed in send visitors who are not signed in to `/login`, and pages under Platform admin send everyone else to `/`.

## Public pages

| Page                 | Purpose                                                                                                  | Described in                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `/login`             | Sign in, with the two-factor code step.                                                                  | [Account pages](../accounts/portal.md), [Signing in](../accounts/signing-in.md) |
| `/register`          | Create an account.                                                                                       | [Account pages](../accounts/portal.md)                                          |
| `/password/forgot`   | Ask for a password reset link.                                                                           | [Account pages](../accounts/portal.md)                                          |
| `/password/reset`    | Choose a new password from the emailed link.                                                             | [Account pages](../accounts/portal.md)                                          |
| `/verify/email`      | Enter the 6-digit email verification code.                                                               | [Account pages](../accounts/portal.md)                                          |
| `/setup/register`    | Create the first platform admin. Shown only until one exists.                                            | [First-run setup](./first-run.md)                                               |
| `/setup/verify`      | Verify the first admin's email.                                                                          | [First-run setup](./first-run.md)                                               |
| `/invitation/accept` | See an invitation and accept or decline it.                                                              | [Invitations](../organizations/invitations.md#in-the-portal)                    |
| `/404`               | "Page Not Found", with a button back to the dashboard. Shown for every address the portal does not have. | This page                                                                       |
| Error page           | Next.js's standard error page, for the status code, when an error has no page of its own.                | This page                                                                       |

## Signed in

| Page                     | Purpose                                                                                                  | Described in                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `/`                      | The dashboard. A placeholder today: it shows your email and says what it will hold has not been decided. | This page                                                                    |
| `/ticket`                | Every ticket you may see, with filters and paging.                                                       | [Finding tickets](../tickets/finding.md)                                     |
| `/ticket/mine`           | Staff: active tickets assigned to you.                                                                   | [Finding tickets](../tickets/finding.md)                                     |
| `/ticket/department`     | Staff: active tickets of your departments.                                                               | [Finding tickets](../tickets/finding.md)                                     |
| `/ticket/create`         | Create a ticket.                                                                                         | [Creating a ticket](../tickets/creating.md)                                  |
| `/ticket/:id`            | A ticket's thread, details and history.                                                                  | [Viewing a ticket](../tickets/viewing.md)                                    |
| `/organization`          | The organizations you can reach, as cards, with **Add Organization**.                                    | [Organizations and members](../organizations/organizations.md#in-the-portal) |
| `/organization/:id`      | One organization: Details, Logo, Members and Delete tabs.                                                | [Organizations and members](../organizations/organizations.md#in-the-portal) |
| `/account`               | Your name and email.                                                                                     | [Account pages](../accounts/portal.md#account-area)                          |
| `/account/security`      | Change your password.                                                                                    | [Account pages](../accounts/portal.md#account-area)                          |
| `/account/invites`       | Your pending invitations.                                                                                | [Account pages](../accounts/portal.md#account-area)                          |
| `/account/settings`      | Time zone and language, disabled placeholders.                                                           | [Account pages](../accounts/portal.md#account-area)                          |
| `/account/notifications` | "Coming Soon".                                                                                           | [Account pages](../accounts/portal.md#account-area)                          |

## Platform admin

| Page                        | Purpose                                                | Described in                                                 |
| --------------------------- | ------------------------------------------------------ | ------------------------------------------------------------ |
| `/admin`                    | Has no page of its own. Forwards to `/admin/accounts`. | [The admin area](../organizations/admin-area.md)             |
| `/admin/accounts`           | Search accounts.                                       | [The admin area](../organizations/admin-area.md)             |
| `/admin/accounts/:id`       | One account: platform role, status and organizations.  | [The admin area](../organizations/admin-area.md)             |
| `/admin/departments`        | The departments table.                                 | [Departments](../organizations/departments.md#in-the-portal) |
| `/admin/departments/create` | Create a department.                                   | [Departments](../organizations/departments.md#in-the-portal) |
| `/admin/departments/:id`    | One department: Details and Members tabs.              | [Departments](../organizations/departments.md#in-the-portal) |
| `/admin/tags`               | The tags table.                                        | [Tags](../organizations/tags.md#in-the-portal)               |
| `/admin/tags/create`        | Create a tag.                                          | [Tags](../organizations/tags.md#in-the-portal)               |
| `/admin/tags/:id`           | Edit or delete one tag.                                | [Tags](../organizations/tags.md#in-the-portal)               |
