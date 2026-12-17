---
id: history
sidebar_position: 6
title: History and tags
---

## History

Every change to a ticket is recorded as an event that says who changed what, from which value to which. Events are written by the API and never edited. Replies are not events, and they are listed separately.

| Event                 | What it records                                                            |
| --------------------- | -------------------------------------------------------------------------- |
| `created`             | The ticket was created.                                                    |
| `status-changed`      | The status changed, from one status to another.                            |
| `priority-changed`    | The priority changed.                                                      |
| `type-changed`        | The type changed.                                                          |
| `department-changed`  | The department changed, from one department to another or to none.         |
| `department-archived` | The department was retired while the ticket was active, so it was cleared. |
| `account-changed`     | The assignee changed, to someone else or to nobody.                        |
| `tag-added`           | A tag was added. The event holds the tag's slug.                           |
| `tag-removed`         | A tag was removed. The event holds the tag's slug.                         |

The person behind an event is its actor. When the actor is empty, the system made the change, as when the timers close a ticket.

For account and department events, the API also returns the names of the people and departments, so a client can read the history without further requests.

### In the portal

The ticket page shows events between the replies, in time order, as one line each:

- Sam Staff changed the status from Open to Pending
- Sam Staff changed the priority from Normal to High
- Sam Staff changed the type from General to Bug
- Sam Staff changed the department from none to Support
- Sam Staff changed the assignee from nobody to Alex Agent
- The Support department was retired, so the ticket has no department
- Sam Staff added the tag billing
- The system changed the status from Resolved to Closed

Customers do not see the tag lines.

## Last activity

A ticket's **last activity** moves forward whenever a reply or an event is added, even when nothing on the ticket itself changed. Ticket lists are sorted by it, newest first.

## Tags

Tags are staff-only labels for sorting and filtering tickets. A tag has a label and a slug.

- Staff set tags when creating a ticket and on the ticket page.
- Staff can filter the ticket list by a tag.
- Customers never see a ticket's tags.
- Deleting a tag removes it from every ticket. The history keeps the tag's slug, so the past still reads correctly.

Creating, renaming and deleting tags is done in the admin area.
