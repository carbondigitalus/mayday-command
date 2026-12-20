---
id: team
sidebar_position: 8
title: Team
---

Teams and their members. See [Teams](../organizations/teams.md).

7 operations.

| Operation                     | Who may call          |
| ----------------------------- | --------------------- |
| `POST /team/member/:teamID`   | Platform admin        |
| `DELETE /team/member/:teamID` | Platform admin        |
| `POST /team`                  | Platform admin        |
| `GET /team`                   | All roles             |
| `GET /team/mine`              | Platform admin, agent |
| `GET /team/:teamID`           | Platform admin, agent |
| `PATCH /team/:teamID`         | Platform admin        |

## `POST /team/member/:teamID`

Adds the platform admin or agent named by `accountID` in the body to
the team. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `teamID`.
- **Body** (JSON): `accountID` (required).
- **Success:** 201.

## `DELETE /team/member/:teamID`

Removes the account named by `accountID` in the body from the
team, unassigning it from the team's active tickets. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `teamID`.
- **Body** (JSON): `accountID` (required).
- **Success:** 200.

## `POST /team`

Creates a team. Platform admin only.

- **Who may call it:** Platform admin.
- **Body** (JSON): `name` (required), `code` (required).
- **Success:** 201.

## `GET /team`

The teams to pick from. Any role; platform admins and agents also see inactive ones and
each team's `memberCount`.

- **Who may call it:** All roles.
- **Success:** 200.

## `GET /team/mine`

The active teams the signed-in account belongs to. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Success:** 200.

## `GET /team/:teamID`

One team with its members. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `teamID`.
- **Success:** 200.

## `PATCH /team/:teamID`

Updates the team's name, code or active state. Setting `isActive` to
false retires it and sends its active tickets back to the unassigned queue. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `teamID`.
- **Body** (JSON): `name`, `code`, `isActive`.
- **Success:** 200.
