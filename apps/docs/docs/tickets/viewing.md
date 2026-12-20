---
id: viewing
sidebar_position: 8
title: The ticket page
---

Opening a ticket shows `/ticket/{id}` in the portal. The page has the ticket's number and subject at the top, a link back to the list, and two parts side by side: the conversation and a details panel.

## The conversation

Two tabs hold the conversation:

- **Details** has the replies and changes in time order, then the reply box. See [Replies and internal notes](./replies.md).
- **Attachments** lists every file on the ticket, with its size, who added it and when. See [Attachments](./attachments.md). The tab's title shows how many files there are.

Both tabs stay open in the background, so switching tabs does not lose a reply you are writing.

Messages show their author, the time and any attachments. Their text is Markdown.

## The details panel

| Detail            | Staff                                        | Customers                                           |
| ----------------- | -------------------------------------------- | --------------------------------------------------- |
| **Status**        | A menu with every status.                    | A label, and **Close Ticket** or **Reopen Ticket**. |
| **Priority**      | A menu.                                      | A menu, unless the ticket is locked or read only.   |
| **Type**          | A menu.                                      | Text.                                               |
| **Organization**  | Text.                                        | Text.                                               |
| **Requester**     | Name and email address.                      | Name and email address.                             |
| **Team**          | A menu of active teams, or none.             | Text.                                               |
| **Assignee**      | A menu, or **Nobody**.                       | Text.                                               |
| **Ticket Tags**   | A menu of ticket tags, with several choices. | Not shown.                                          |
| **Created**       | Date and time.                               | Date and time.                                      |
| **Last activity** | Date and time.                               | Date and time.                                      |

Staff changes are saved the moment they are made, one at a time. An error, such as an assignee who is not in the team, is shown above the panel.

**Close Ticket** is offered while the ticket is not closed or locked. **Reopen Ticket** is offered on a closed or resolved ticket. Neither is offered in a deactivated organization.
