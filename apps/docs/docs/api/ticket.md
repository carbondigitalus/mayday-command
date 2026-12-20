---
id: ticket
sidebar_position: 10
title: Ticket
---

Tickets and their replies. See [Tickets](../tickets/lifecycle.md).

5 operations.

| Operation                        | Who may call |
| -------------------------------- | ------------ |
| `POST /ticket/message/:ticketID` | All roles    |
| `POST /ticket`                   | All roles    |
| `GET /ticket`                    | All roles    |
| `GET /ticket/:ticketID`          | All roles    |
| `PATCH /ticket/:ticketID`        | All roles    |

## `POST /ticket/message/:ticketID`

Adds a reply, as multipart form data with up to five attachments in `files`.
Staff can make it an internal note. A customer's reply reopens a pending, resolved or closed ticket. Any role
that can see the ticket.

- **Who may call it:** All roles.
- **Path:** `ticketID`.
- **Body** (multipart form): `body` (required), `isInternal`, `files`.
- **Success:** 201.

## `POST /ticket`

Creates a ticket with its first message, as multipart form data with up to five attachments in
`files`. A customer creates it for one of their organizations; staff create it for any organization on a
customer's behalf. Any role.

- **Who may call it:** All roles.
- **Body** (multipart form): `ticketTagIDList`, `subject` (required), `body` (required), `organizationID` (required), `type`, `teamID`, `requesterID`, `priority`, `assignedAccountID`, `files`.
- **Success:** 201.

## `GET /ticket`

One page of the tickets the account may see, most recently active first, with filters. Any
role; organization members see only their own tickets.

- **Who may call it:** All roles.
- **Query:** `status`, `assignee`, `teamID`, `limit`, `organizationID`, `page`, `priority`, `requesterID`, `search`, `ticketTagID`, `type`.
- **Success:** 200.

## `GET /ticket/:ticketID`

One ticket with its messages and events. Any role that can see the ticket; customers
don't see internal notes or ticket tags.

- **Who may call it:** All roles.
- **Path:** `ticketID`.
- **Success:** 200.

## `PATCH /ticket/:ticketID`

Changes the status, priority, type, team, assignee or ticket tags. Staff change
anything; customers can only close or reopen. Any role that can see the ticket.

- **Who may call it:** All roles.
- **Path:** `ticketID`.
- **Body** (JSON): `priority`, `status`, `type`, `teamID`, `assignedAccountID`, `ticketTagIDList`.
- **Success:** 200.
