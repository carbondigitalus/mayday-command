---
id: permissions
sidebar_position: 5
title: Who can see and change what
---

## Who sees which tickets

| Role                  | Tickets they see                                                  |
| --------------------- | ----------------------------------------------------------------- |
| Platform admin, agent | Every ticket.                                                     |
| Organization admin    | Every ticket in the organizations they administer.                |
| Organization member   | Only the tickets they requested, in organizations they belong to. |

A ticket you may not see answers with the same 404, "Ticket not found.", as one that does not exist.

A requester who is removed from an organization can no longer see their tickets in it, and is not emailed about them.

Customers never see:

- internal notes and their attachments,
- tags, or the history entries for tags added or removed.

## What customers can change

A customer can change the **priority**, and **close** or **reopen** a ticket.

- **Close** is allowed from any status except locked.
- **Reopen** moves a closed or resolved ticket back to open.
- Any other status is refused with "Customers can only close or reopen a ticket."
- Anything else in the request, such as the type, department, assignee or tags, is ignored without an error.
- Nothing can be changed on a locked ticket. The answer is "This ticket is locked. Please open a new ticket."
- Nothing can be changed in a deactivated organization: "This organization is deactivated, so it is read only." Customers can still read the ticket.

In the portal a customer gets a **Close Ticket** or **Reopen Ticket** button, and a priority menu. The rest of the ticket's details are shown as text.

## What staff can change

Platform admins and agents can change the status, priority, type, department, assignee and tags, on any ticket, including locked ones and ones in a deactivated organization. In the portal each choice in the details panel is saved as soon as it is made.

### Department and assignee

- Leaving a field out changes nothing. Sending `null` clears the department or the assignee.
- The department must exist and be active.
- The assignee must be a platform admin or agent, and must belong to the ticket's department when it has one. To move a ticket to a department that the assignee isn't in, change or clear the assignee first.
- In the portal, with a department set, the assignee menu lists that department's members. Without one, it offers only **Assign to me**. **Nobody** clears it.

### Tags

`tagIDList` is the ticket's complete set of tags. Tags not listed are removed, and an empty list removes them all. A tag that does not exist is refused with "Tag not found."

### Reopening a finished ticket

When a ticket moves from closed or locked to any active status, whoever does it, its assignment is checked:

- If its department has been retired, the department and the assignee are cleared, with a "department archived" entry in the history.
- If its assignee is no longer a platform admin or agent, or has left the department, the assignee is cleared.

## Emails about changes

- A new assignee is emailed an alert, unless they assigned it to themselves.
- The requester is emailed when staff set the ticket to resolved or closed, and when the timers close it. Unlocking a locked ticket is not announced, and neither is a customer closing their own ticket.
- Nothing else about an update sends email.

## With the API

`PATCH /ticket/{ticketID}` takes JSON.

| Field               | Notes                                    |
| ------------------- | ---------------------------------------- |
| `status`            | A [status](./lifecycle.md#statuses).     |
| `priority`          | A [priority](./lifecycle.md#priorities). |
| `type`              | A [type](./lifecycle.md#types).          |
| `departmentID`      | A UUID, or `null` to clear.              |
| `assignedAccountID` | A UUID, or `null` to unassign.           |
| `tagIDList`         | The complete list of tag UUIDs.          |

It answers with the whole ticket again. Setting a value the ticket already has changes nothing and records nothing.
