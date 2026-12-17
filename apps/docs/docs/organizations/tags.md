---
id: tags
sidebar_position: 4
title: Tags
---

A tag is a staff-only label for filtering tickets. Customers never see tags. All five routes are open to platform admins and agents.

| Route                | Purpose                                                        |
| -------------------- | -------------------------------------------------------------- |
| `POST /tag`          | Create. Body `slug` and `label`.                               |
| `GET /tag`           | All tags ordered by label, each with a `ticketCount`.          |
| `GET /tag/:tagID`    | One tag with its `ticketCount`. Unknown: 404, "Tag not found." |
| `PATCH /tag/:tagID`  | Change the slug or label.                                      |
| `DELETE /tag/:tagID` | Delete for good.                                               |

## Slug and label

The **slug** is unique and uses lowercase letters and digits in words joined by single hyphens, such as `needs-parts` ("slug can only use lowercase letters, numbers and single hyphens, such as needs-parts."). A duplicate answers 409. The **label** is the display text, such as `Needs parts`.

## Deleting and renaming

Deleting a tag removes it from every ticket. Ticket history records the slug rather than the ID, so old entries still say which tag it was. Changing a slug does not rewrite history either: it keeps the slug the tag had at the time. See [Ticket history](../tickets/history.md).

## In the portal

Under **Admin → Tags**: a table of Label, Slug, Tickets and Last updated, with a create button. A tag's page edits the label and slug ("Ticket history keeps the old slug if you change it.") and has a delete button with a confirmation. Staff set tags on tickets from the ticket's details (see [Viewing a ticket](../tickets/viewing.md)).
