---
id: ticket-tag
sidebar_position: 9
title: Ticket tag
---

Staff-only ticket labels. See [Ticket Tags](../organizations/ticket-tags.md).

5 operations.

| Operation                         | Who may call          |
| --------------------------------- | --------------------- |
| `POST /ticket-tag`                | Platform admin, agent |
| `GET /ticket-tag`                 | Platform admin, agent |
| `DELETE /ticket-tag/:ticketTagID` | Platform admin, agent |
| `GET /ticket-tag/:ticketTagID`    | Platform admin, agent |
| `PATCH /ticket-tag/:ticketTagID`  | Platform admin, agent |

## `POST /ticket-tag`

Creates a ticket tag. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Body** (JSON): `slug` (required), `label` (required).
- **Success:** 201.

## `GET /ticket-tag`

Every ticket tag, ordered by label, each with its `ticketCount`. Platform admin or agent; customers never
see ticket tags.

- **Who may call it:** Platform admin, agent.
- **Success:** 200.

## `DELETE /ticket-tag/:ticketTagID`

Deletes the ticket tag and removes it from every ticket. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `tagID`.
- **Success:** 200.

## `GET /ticket-tag/:ticketTagID`

One ticket tag with its `ticketCount`. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `tagID`.
- **Success:** 200.

## `PATCH /ticket-tag/:ticketTagID`

Updates the ticket tag's slug or label. Platform admin or agent.

- **Who may call it:** Platform admin, agent.
- **Path:** `tagID`.
- **Body** (JSON): `slug`, `label`.
- **Success:** 200.
