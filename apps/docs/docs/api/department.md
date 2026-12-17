---
id: department
sidebar_position: 8
title: Department
---

Departments and their members. See [Departments](../organizations/departments.md).

7 operations.

| Operation                                 | Who may call          |
| ----------------------------------------- | --------------------- |
| `POST /department/member/:departmentID`   | Platform admin        |
| `DELETE /department/member/:departmentID` | Platform admin        |
| `POST /department`                        | Platform admin        |
| `GET /department`                         | All roles             |
| `GET /department/mine`                    | Platform admin, agent |
| `GET /department/:departmentID`           | Platform admin, agent |
| `PATCH /department/:departmentID`         | Platform admin        |

## `POST /department/member/:departmentID`

Adds the platform admin or agent named by `accountID` in the body to
the department. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `departmentID`.
- **Body** (JSON): `accountID` (required).
- **Success:** 201.

## `DELETE /department/member/:departmentID`

Removes the account named by `accountID` in the body from the
department, unassigning it from the department's active tickets. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `departmentID`.
- **Body** (JSON): `accountID` (required).
- **Success:** 200.

## `POST /department`

Creates a department. Platform admin only.

- **Who may call it:** Platform admin.
- **Body** (JSON): `name` (required), `code` (required).
- **Success:** 201.

## `GET /department`

The departments to pick from. Any role; platform admins and agents also see inactive ones and
each department's `memberCount`.

- **Who may call it:** All roles.
- **Success:** 200.

## `GET /department/mine`

The active departments the signed-in account belongs to. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Success:** 200.

## `GET /department/:departmentID`

One department with its members. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `departmentID`.
- **Success:** 200.

## `PATCH /department/:departmentID`

Updates the department's name, code or active state. Setting `isActive` to
false retires it and sends its active tickets back to the unassigned queue. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `departmentID`.
- **Body** (JSON): `name`, `code`, `isActive`.
- **Success:** 200.
