---
id: finding
sidebar_position: 7
title: Finding tickets
---

## Views in the portal

| Page             | Address        | Who        | Starts with                                    |
| ---------------- | -------------- | ---------- | ---------------------------------------------- |
| **Tickets**      | `/ticket`      | Everyone   | Every ticket you may see.                      |
| **Team Tickets** | `/ticket/team` | Staff only | The active tickets of the teams you belong to. |
| **My Tickets**   | `/ticket/mine` | Staff only | The active tickets assigned to you.            |

"Active" means every status except closed and locked. A customer who opens one of the staff views sees a notice and a link to **Tickets**. Staff who are in no team see "You aren't in any team yet. Ask an administrator to add you to one."

Each list shows 25 tickets per page, newest activity first, with **Previous** and **Next** buttons and "Page 1 of 3". The columns are the number, subject, status, priority, organization, requester, assignee and last activity. Team Tickets adds a team column, and My Tickets leaves out the assignee.

## The search panel

| Filter           | Who sees it              | Choices                                  |
| ---------------- | ------------------------ | ---------------------------------------- |
| **Search**       | Everyone                 | Text in the subject, or a ticket number. |
| **Status**       | Everyone                 | **Active**, or any one status.           |
| **Priority**     | Everyone                 | Any one priority.                        |
| **Type**         | Everyone                 | Any one type.                            |
| **Organization** | Staff                    | Any organization.                        |
| **Team**         | Staff, on Team Tickets   | **All my teams**, or one of yours.       |
| **Assignee**     | Staff, except My Tickets | **Assigned to me** or **Unassigned**.    |
| **Ticket Tag**   | Staff                    | Any ticket tag.                          |

Filters combine. **Search** applies them, and **Reset** puts them back to what the page starts with. With no match, the list says "No tickets match that search."

## With the API

`GET /ticket` takes every filter as an optional query parameter, and they combine.

| Parameter        | Meaning                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `status`         | A status, or `active` for every status but closed and locked.                                  |
| `priority`       | A priority.                                                                                    |
| `type`           | A type.                                                                                        |
| `organizationID` | Tickets in this organization.                                                                  |
| `requesterID`    | Tickets requested by this account.                                                             |
| `teamID`         | A team's ID, or `mine` for every active team the signed-in account belongs to.                 |
| `assignee`       | `unassigned`, `mine`, or an account ID.                                                        |
| `ticketTagID`    | Staff only. Ignored for customers.                                                             |
| `search`         | Text anywhere in the subject, ignoring case, or a ticket number with or without a leading `#`. |
| `page`           | Starts at 1.                                                                                   |
| `limit`          | 25 by default, 100 at most.                                                                    |

- Only the tickets you may see are searched, so a filter never reveals more.
- `teamID=mine` matches the active teams you belong to. An account in none gets an empty page.
- A `teamID` or `assignee` that is not `mine` (or `unassigned`) and not a UUID is refused with a 400.
- The answer holds `data` (the tickets), `limit`, `page` and `total`, the number of tickets that match in all.
- Each ticket in a list names its organization, requester, assigned team and assigned person.
