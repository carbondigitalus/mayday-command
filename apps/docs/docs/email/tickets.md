---
id: ticket-emails
sidebar_position: 2
title: Ticket emails
---

Only a ticket's **requester** and its **assignee** are ever emailed. Nobody is emailed about their own change, except the receipt for a ticket they opened for themselves. A deactivated account is never emailed, and neither is a requester who can no longer see the ticket.

Emails go out after the change is saved. If queueing fails, the error is logged and the change stands: a ticket is never rolled back because an email could not be queued. No email carries the text of a reply, only a link to the ticket.

## Who is told what

| What happened              | Requester gets    | Assignee gets                                                                    |
| -------------------------- | ----------------- | -------------------------------------------------------------------------------- |
| Ticket created             | `ticket-received` | `ticket-staff-alert` (_new ticket_), if assigned at creation and not the creator |
| Ticket assigned to someone | Nothing           | `ticket-staff-alert` (_assigned_), unless they did it themselves                 |
| Staff reply                | `ticket-reply`    | Nothing                                                                          |
| Customer reply             | Nothing           | `ticket-staff-alert` (_customer reply_)                                          |
| Internal note              | Nothing           | Nothing                                                                          |
| Ticket resolved or closed  | `ticket-status`   | Nothing                                                                          |
| Any other status change    | Nothing           | Nothing                                                                          |

## Alert reasons

| Reason           | Subject                    | Body                                           |
| ---------------- | -------------------------- | ---------------------------------------------- |
| `assigned`       | Assigned to you            | _Name_ assigned a ticket to you.               |
| `customer-reply` | New customer reply         | _Name_ replied to a ticket assigned to you.    |
| `new-ticket`     | New ticket assigned to you | _Name_ opened a ticket and assigned it to you. |

No alert is sent when nobody is assigned, the assignee is deactivated, or the assignee is the person who made the change.

## Receipt

`ticket-received` says "We received your request and will get back to you as soon as we can." When staff opened the ticket for the customer, it instead names them: "_Name_ opened a ticket for you." It includes the number, the subject and a **View Ticket** button.

## Resolved and closed

A status email is sent only for **resolved** and **closed**, including ones made by the [timers](../tickets/lifecycle.md). It is not sent when the requester made the change themselves.

| Status              | Wording                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resolved            | "Your ticket was marked resolved." and "If it isn't fixed, open the ticket and reply to reopen it. With no reply in 7 days it closes on its own." |
| Closed by staff     | "Your ticket was closed."                                                                                                                         |
| Closed by the timer | "Your ticket was closed automatically because it had no recent activity."                                                                         |

A closed ticket's email adds "If you still need help, you can reopen the ticket for 30 days. After that it is locked and you will need to open a new one." The day counts come from the same timers that act on the ticket, so they change with them.
