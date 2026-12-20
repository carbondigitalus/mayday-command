---
id: teams
sidebar_position: 3
title: Teams
---

A team is a team of platform staff that tickets are assigned to, such as Buildings. Teams belong to the help desk, not to a customer organization.

## Fields

| Field      | Rule                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| `name`     | Display name. Required.                                                                                    |
| `code`     | Short label, unique. Lowercase letters and digits in words joined by single hyphens, such as `it-support`. |
| `isActive` | New teams are active.                                                                                      |

A duplicate code answers 409. The code is meant for email subject triggers such as `[team:buildings]`. Email tickets are not built yet (see [what is not built](../email/notifications.md#not-built-yet)), so nothing reads it today.

## Never deleted

Teams are never deleted, only retired by setting `isActive` to false, so old tickets keep pointing at them.

Retiring an active team releases its active tickets in one transaction: the team and any assignee are cleared, and each ticket gets a **team archived** event, plus an **account changed** event when it had an assignee. Finished tickets (closed, locked) keep the team as history. See [Ticket history](../tickets/history.md).

## Members

Only platform admins and agents can belong to a team.

| Route                         | Notes                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /team/member/:teamID`   | Body `accountID`. 400 when the account has no platform role ("Only platform admins and agents can belong to a team."), 409 when already in. |
| `DELETE /team/member/:teamID` | Body `accountID`. 404 when not in it ("That account is not in this team.").                                                                 |

Removing a member unassigns them from every active ticket they hold in that team, each with an account changed event, in one transaction. An assignee must belong to their ticket's team, which is why.

## Reading

| Route                               | Who            | Returns                                                                                                                                    |
| ----------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /team`                         | All roles      | By name. Platform staff see every team, retired ones too, each with a `memberCount`. Everyone else sees active ones only, without a count. |
| `GET /team/mine`                    | Platform staff | The active teams you belong to: id, name, code.                                                                                            |
| `GET /team/:teamID`                 | Platform staff | One team with its members (id, names, email, role).                                                                                        |
| `POST /team`, `PATCH /team/:teamID` | Platform admin | Create, and change name, code or `isActive`.                                                                                               |

## In the portal

Under **Admin → Teams**: a table of Name, Code, Members, Status (Active or Inactive) and Last updated, with a button to create one. A team's page has two tabs. **Details** edits name and code ("Changing it affects anything that uses the old code, such as email subject triggers.") and has an **Active** switch; switching it off asks for confirmation: "Deactivating this team returns its active tickets to the unassigned queue." **Members** searches active platform staff to add, and removes members after "Their active tickets in this team will be unassigned."
