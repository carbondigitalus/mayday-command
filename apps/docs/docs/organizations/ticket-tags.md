---
id: ticket-tags
sidebar_position: 4
title: Ticket tags
---

A ticket tag is a staff-only label for filtering tickets. Customers never see ticket tags. All five routes are open to platform admins and agents.

| Route                             | Purpose                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `POST /ticket-tag`                | Create. Body `slug` and `label`.                                             |
| `GET /ticket-tag`                 | All ticket tags ordered by label, each with a `ticketCount`.                 |
| `GET /ticket-tag/:ticketTagID`    | One ticket tag with its `ticketCount`. Unknown: 404, "Ticket tag not found." |
| `PATCH /ticket-tag/:ticketTagID`  | Change the slug or label.                                                    |
| `DELETE /ticket-tag/:ticketTagID` | Delete for good.                                                             |

## Slug and label

The **slug** is unique and uses lowercase letters and digits in words joined by single hyphens, such as `needs-parts` ("slug can only use lowercase letters, numbers and single hyphens, such as needs-parts."). A duplicate answers 409. The **label** is the display text, such as `Needs parts`.

## Deleting and renaming

Deleting a ticket tag removes it from every ticket. Ticket history records the slug rather than the ID, so old entries still say which ticket tag it was. Changing a slug does not rewrite history either: it keeps the slug the ticket tag had at the time. See [Ticket history](../tickets/history.md).

## In the portal

Under **Admin → Ticket Tags**: a table of Label, Slug, Tickets and Last updated, with a create button. A ticket tag's page edits the label and slug ("Ticket history keeps the old slug if you change it.") and has a delete button with a confirmation. Staff set ticket tags on tickets from the ticket's details (see [Viewing a ticket](../tickets/viewing.md)).
