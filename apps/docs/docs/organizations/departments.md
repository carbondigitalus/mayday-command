---
id: departments
sidebar_position: 3
title: Departments
---

A department is a team of platform staff that tickets are assigned to, such as Buildings. Departments belong to the help desk, not to a customer organization.

## Fields

| Field      | Rule                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| `name`     | Display name. Required.                                                                                    |
| `code`     | Short label, unique. Lowercase letters and digits in words joined by single hyphens, such as `it-support`. |
| `isActive` | New departments are active.                                                                                |

A duplicate code answers 409. The code is meant for email subject triggers such as `[dept:buildings]`. Email tickets are not built yet (see [what is not built](../email/notifications.md#not-built-yet)), so nothing reads it today.

## Never deleted

Departments are never deleted, only retired by setting `isActive` to false, so old tickets keep pointing at them.

Retiring an active department releases its active tickets in one transaction: the department and any assignee are cleared, and each ticket gets a **department archived** event, plus an **account changed** event when it had an assignee. Finished tickets (closed, locked) keep the department as history. See [Ticket history](../tickets/history.md).

## Members

Only platform admins and agents can belong to a department.

| Route                                     | Notes                                                                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /department/member/:departmentID`   | Body `accountID`. 400 when the account has no platform role ("Only platform admins and agents can belong to a department."), 409 when already in. |
| `DELETE /department/member/:departmentID` | Body `accountID`. 404 when not in it ("That account is not in this department.").                                                                 |

Removing a member unassigns them from every active ticket they hold in that department, each with an account changed event, in one transaction. An assignee must belong to their ticket's department, which is why.

## Reading

| Route                                                 | Who            | Returns                                                                                                                                          |
| ----------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /department`                                     | All roles      | By name. Platform staff see every department, retired ones too, each with a `memberCount`. Everyone else sees active ones only, without a count. |
| `GET /department/mine`                                | Platform staff | The active departments you belong to: id, name, code.                                                                                            |
| `GET /department/:departmentID`                       | Platform staff | One department with its members (id, names, email, role).                                                                                        |
| `POST /department`, `PATCH /department/:departmentID` | Platform admin | Create, and change name, code or `isActive`.                                                                                                     |

## In the portal

Under **Admin → Departments**: a table of Name, Code, Members, Status (Active or Inactive) and Last updated, with a button to create one. A department's page has two tabs. **Details** edits name and code ("Changing it affects anything that uses the old code, such as email subject triggers.") and has an **Active** switch; switching it off asks for confirmation: "Deactivating this department returns its active tickets to the unassigned queue." **Members** searches active platform staff to add, and removes members after "Their active tickets in this department will be unassigned."
