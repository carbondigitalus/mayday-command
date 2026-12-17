---
id: replies
sidebar_position: 3
title: Replies and internal notes
---

A ticket is a conversation. The first message comes with the ticket, and everyone who can see the ticket can add more.

## Replying in the portal

Open a ticket and use the reply box on the **Details** tab. Write the message in Markdown, attach files if you need to, and choose **Send Reply**. The ticket reloads with your reply at the end of the conversation.

The conversation lists replies and changes to the ticket together, oldest first, so you can see what was said and what was done in one place. The line that says who created the ticket is left out, because the first message already says it.

## When there is no reply box

- A **locked** ticket shows "This ticket is locked, so it can no longer be replied to."
- A ticket in a **deactivated organization** shows "This organization is deactivated, so this ticket is read only." Customers can read it and cannot change it. Staff can still reply.

## Internal notes

Platform staff see a switch under the reply box: **Internal note: customers cannot see it**. With it on, the button reads **Add Note**.

An internal note:

- is shown only to platform staff, with an **Internal note** label and a highlighted background,
- keeps its attachments hidden from customers too,
- sends no email.

If a customer sends one through the API, they are refused with "Only staff can add internal notes."

## What a reply does to the ticket

- **A customer's reply reopens the ticket** when it was pending, resolved or closed. The status becomes open and the change is recorded in the history. A ticket in any other status keeps its status.
- **A staff reply does not change the status.**
- A reply on a locked ticket is refused: customers are told "This ticket is locked. Please open a new ticket." Staff are told "This ticket is locked. Set it back to closed before replying, then lock it again."
- Any reply counts as activity, so the ticket moves to the top of lists sorted by last activity.

When a customer's reply reopens a finished ticket, the department and assignee are checked again. See [Who can see and change what](./permissions.md#reopening-a-finished-ticket).

## Emails

- A staff reply emails the requester. The email names who replied and links to the ticket.
- A customer's reply emails the assignee, when there is one.
- An internal note emails nobody.

The email never contains the text of the reply. Only the link does.

## With the API

`POST /ticket/message/{ticketID}` takes multipart form data.

| Field        | Required | Notes                                                                               |
| ------------ | -------- | ----------------------------------------------------------------------------------- |
| `body`       | Yes      | The reply's text.                                                                   |
| `isInternal` | No       | Staff only. The text `true` makes the reply an internal note. Form fields are text. |
| `files`      | No       | Up to 5 files. See [Attachments](./attachments.md).                                 |

It answers with the whole ticket again.
