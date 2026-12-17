---
id: tag
sidebar_position: 9
title: Tag
---

Staff-only ticket labels. See [Tags](../organizations/tags.md).

5 operations.

| Operation            | Who may call          |
| -------------------- | --------------------- |
| `POST /tag`          | Platform admin, agent |
| `GET /tag`           | Platform admin, agent |
| `DELETE /tag/:tagID` | Platform admin, agent |
| `GET /tag/:tagID`    | Platform admin, agent |
| `PATCH /tag/:tagID`  | Platform admin, agent |

## `POST /tag`

Creates a tag. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Body** (JSON): `slug` (required), `label` (required).
- **Success:** 201.

## `GET /tag`

Every tag, ordered by label, each with its `ticketCount`. Platform admin or agent; customers never
see tags.

- **Who may call it:** Platform admin, agent.
- **Success:** 200.

## `DELETE /tag/:tagID`

Deletes the tag and removes it from every ticket. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `tagID`.
- **Success:** 200.

## `GET /tag/:tagID`

One tag with its `ticketCount`. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `tagID`.
- **Success:** 200.

## `PATCH /tag/:tagID`

Updates the tag's slug or label. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `tagID`.
- **Body** (JSON): `slug`, `label`.
- **Success:** 200.
