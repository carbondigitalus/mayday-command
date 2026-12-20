---
id: history
sidebar_position: 6
title: History and ticket tags
---

## History

Every change to a ticket is recorded as an event that says who changed what, from which value to which. Events are written by the API and never edited. Replies are not events, and they are listed separately.

| Event                | What it records                                                      |
| -------------------- | -------------------------------------------------------------------- |
| `created`            | The ticket was created.                                              |
| `status-changed`     | The status changed, from one status to another.                      |
| `priority-changed`   | The priority changed.                                                |
| `type-changed`       | The type changed.                                                    |
| `team-changed`       | The team changed, from one team to another or to none.               |
| `team-archived`      | The team was retired while the ticket was active, so it was cleared. |
| `account-changed`    | The assignee changed, to someone else or to nobody.                  |
| `ticket-tag-added`   | A ticket tag was added. The event holds the ticket tag's slug.       |
| `ticket-tag-removed` | A ticket tag was removed. The event holds the ticket tag's slug.     |

The person behind an event is its actor. When the actor is empty, the system made the change, as when the timers close a ticket.

For account and team events, the API also returns the names of the people and teams, so a client can read the history without further requests.

### In the portal

The ticket page shows events between the replies, in time order, as one line each:

- Sam Staff changed the status from Open to Pending
- Sam Staff changed the priority from Normal to High
- Sam Staff changed the type from General to Bug
- Sam Staff changed the team from none to Support
- Sam Staff changed the assignee from nobody to Alex Agent
- The Support team was retired, so the ticket has no team
- Sam Staff added the ticket tag billing
- The system changed the status from Resolved to Closed

Customers do not see the ticket tag lines.

## Last activity

A ticket's **last activity** moves forward whenever a reply or an event is added, even when nothing on the ticket itself changed. Ticket lists are sorted by it, newest first.

## Ticket tags

Ticket tags are staff-only labels for sorting and filtering tickets. A ticket tag has a label and a slug.

- Staff set ticket tags when creating a ticket and on the ticket page.
- Staff can filter the ticket list by a ticket tag.
- Customers never see a ticket's ticket tags.
- Deleting a ticket tag removes it from every ticket. The history keeps the ticket tag's slug, so the past still reads correctly.

Creating, renaming and deleting ticket tags is done in the admin area.
