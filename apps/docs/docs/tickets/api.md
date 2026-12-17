---
id: api
sidebar_position: 9
title: Ticket API
---

All ticket routes need a signed-in account (the session cookie) and are open to every role. What a role can do is decided inside the routes, as the other pages in this section describe. The full list of routes is in `apps/api/docs/openapi.json`.

| Route                             | Purpose                                                                          | Body                |
| --------------------------------- | -------------------------------------------------------------------------------- | ------------------- |
| `POST /ticket`                    | Create a ticket with its first message. See [Creating a ticket](./creating.md).  | Multipart form data |
| `GET /ticket`                     | One page of tickets you may see. See [Finding tickets](./finding.md).            | Query string        |
| `GET /ticket/{ticketID}`          | One ticket with its messages and events, oldest first.                           |                     |
| `PATCH /ticket/{ticketID}`        | Change a ticket. See [Who can see and change what](./permissions.md).            | JSON                |
| `POST /ticket/message/{ticketID}` | Add a reply or an internal note. See [Replies and internal notes](./replies.md). | Multipart form data |

`GET /ticket/{ticketID}` also returns the ticket's organization, requester, who created it, department, assignee, status timestamps, and for staff its tags. Customers do not get internal notes, tags or tag events.

## Status codes

| Code | Meaning in the ticket routes                                                                                                                                                                        |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400  | The request is not valid: a missing field, a requester outside the organization, a retired department, an assignee who is not staff or not in the department, or an ID that isn't `mine` or a UUID. |
| 401  | There is no valid session.                                                                                                                                                                          |
| 403  | A customer sent an internal note, asked for a status other than close or reopen, or changed a ticket in a deactivated organization.                                                                 |
| 404  | The ticket, organization, department, assignee or tag does not exist, or you may not see it.                                                                                                        |
| 409  | The ticket is locked.                                                                                                                                                                               |
| 413  | An attachment is over 5 MB.                                                                                                                                                                         |
| 415  | An attachment's contents are not an allowed type.                                                                                                                                                   |
| 429  | Too many requests.                                                                                                                                                                                  |
