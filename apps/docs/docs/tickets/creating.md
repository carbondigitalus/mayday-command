---
id: creating
sidebar_position: 2
title: Creating a ticket
---

## In the portal

Choose **Create Ticket** from a ticket list. The form has these fields:

| Field            | Notes                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| **Organization** | Required. Already chosen when you belong to only one.                                           |
| **Subject**      | Required. A short summary of the request.                                                       |
| **Message**      | Required. The first message, written in Markdown.                                               |
| **Type**         | Required. General unless you choose another.                                                    |
| **Priority**     | Required. Normal unless you choose another.                                                     |
| **Department**   | Optional. Only active departments are offered.                                                  |
| **Requester**    | Staff only, required. Who the ticket is for: **Myself** or a member of the chosen organization. |
| **Assignee**     | Staff only, optional. With a department, its members. Without one, only **Assign to me**.       |
| **Tags**         | Staff only, optional. Any number of tags.                                                       |
| **Attachments**  | Optional. See [Attachments](./attachments.md).                                                  |

The form checks the organization, subject and message before it sends anything, and says what is missing. When the ticket is created, the portal opens it.

## Who can create a ticket

Everyone with an account can create one, but the rules differ.

**Customers** create a ticket for an organization they belong to.

- They are always the requester.
- A department is allowed.
- A requester, assignee or tags in the request are dropped without an error.
- An organization they don't belong to is refused with "Organization not found."

**Platform staff** create a ticket for any organization, on a customer's behalf.

- They must name the requester: themselves, or an account that belongs to the organization. Without one, the API answers "Staff must name the requester." A requester outside the organization is refused with "The requester must belong to the ticket's organization."
- They may set the assignee and the tags. Each tag is recorded in the history as added.
- The ticket records who created it separately from who it is for.

For everyone, the organization must be active. A deactivated organization is treated as if it did not exist.

## Department and assignee

- The department must be active. A retired department is refused with "That department has been retired."
- The assignee must be a platform admin or agent. Anyone else is refused with "Tickets can only be assigned to platform admins and agents."
- When the ticket has a department, the assignee must belong to it. Otherwise the request is refused with "The assignee must belong to the ticket's department."

## What happens next

- The ticket starts with the status **Open**, and its history starts with a "created" entry.
- The requester is emailed a receipt, and the assignee, if there is one and it is not the person who created the ticket, is emailed an alert.
- When something fails after files were uploaded, the files are deleted again, so a failed request leaves nothing behind.

## With the API

`POST /ticket` takes multipart form data, so the first message can carry attachments in the `files` field.

| Field               | Required             | Notes                                                             |
| ------------------- | -------------------- | ----------------------------------------------------------------- |
| `subject`           | Yes                  | Text.                                                             |
| `body`              | Yes                  | Text.                                                             |
| `organizationID`    | Yes                  | A UUID.                                                           |
| `type`              | No                   | A [type](./lifecycle.md#types). `general` when left out.          |
| `priority`          | No                   | A [priority](./lifecycle.md#priorities). `normal` when left out.  |
| `departmentID`      | No                   | A UUID.                                                           |
| `requesterID`       | Staff only, required | A UUID. Dropped for customers.                                    |
| `assignedAccountID` | Staff only           | A UUID. Dropped for customers.                                    |
| `tagIDList`         | Staff only           | A UUID, or the field repeated for several. Dropped for customers. |
| `files`             | No                   | Up to 5 files.                                                    |

It answers with the new ticket, as `GET /ticket/{ticketID}` would.
