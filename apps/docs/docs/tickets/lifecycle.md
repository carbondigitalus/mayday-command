---
id: lifecycle
sidebar_position: 1
title: Statuses, priorities and types
---

A ticket is one customer request. It has a number, a subject, a status, a priority, a type and a history of everything that has happened to it.

## Ticket number

Each ticket gets a number from the database, such as `1042`. The number counts up, never repeats, and is what people use to refer to a ticket. The portal shows it as `#1042`, and ticket emails put it at the start of the subject, such as `[#1042] New reply: ...`.

## Statuses

A ticket is in one of seven statuses. A new ticket starts as **Open**.

| Status       | Meaning                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------- |
| **Open**     | New, or waiting on an agent.                                                             |
| **Pending**  | Waiting on the customer. A customer reply moves it back to open.                         |
| **Blocked**  | Can't move forward because of something outside the ticket.                              |
| **Testing**  | A fix is being tested.                                                                   |
| **Resolved** | The agent considers it done. A customer reply reopens it.                                |
| **Closed**   | Done. The customer can still reopen it, until it locks.                                  |
| **Locked**   | Closed for good. Customers can't reopen it or reply, and must open a new ticket instead. |

Platform staff can set any status at any time. Customers can only close a ticket or reopen one. See [Who can see and change what](./permissions.md).

Closed and locked are the **finished** statuses. Every other status counts as **active**. A finished ticket keeps its department and assignee as history.

## What changes a status by itself

| What happens                                               | New status | When          |
| ---------------------------------------------------------- | ---------- | ------------- |
| A customer replies to a pending, resolved or closed ticket | Open       | At once       |
| A ticket stays resolved                                    | Closed     | After 7 days  |
| A ticket stays pending                                     | Closed     | After 7 days  |
| A ticket stays closed                                      | Locked     | After 30 days |

```mermaid
stateDiagram-v2
    pending --> open: customer replies
    resolved --> open: customer replies or reopens
    closed --> open: customer replies or reopens
    resolved --> closed: 7 days
    pending --> closed: 7 days
    closed --> locked: 30 days
```

### The timers

The timers run once an hour. Each counts from the moment the ticket's status last changed, so a ticket that has sat in resolved for more than 7 days closes at the next run. Replies do not restart the count. Only a change of status does.

- The sweep runs in a single database transaction. It holds a database lock while it works, so when several API instances are running, only one of them does the sweep.
- The lock step runs last. A ticket that the sweep has just closed is not locked in the same run.
- Each change is recorded in the ticket's history as a status change with no person behind it, shown as "The system".
- When the sweep closes a ticket, its requester is emailed. Locking sends no email.

:::note Planned

The 7 and 30 day timers are fixed in the code today. Making them admin settings is planned.

:::

### Locked tickets

A locked ticket cannot be replied to by customers or changed by them. Staff can still change it, and unlock it by setting another status. Staff cannot reply to a locked ticket either. They set it back to closed, reply, and lock it again.

## Priorities

| Priority              | Notes                            |
| --------------------- | -------------------------------- |
| **Low** (`low`)       |                                  |
| **Normal** (`normal`) | The default when none is chosen. |
| **High** (`high`)     |                                  |
| **Urgent** (`urgent`) |                                  |

## Types

| Type                                    | Notes                            |
| --------------------------------------- | -------------------------------- |
| **Bug** (`bug`)                         |                                  |
| **Feature request** (`feature-request`) |                                  |
| **General** (`general`)                 | The default when none is chosen. |
| **Incident** (`incident`)               |                                  |
| **Question** (`question`)               |                                  |
| **Work request** (`work-request`)       |                                  |

## Channel

Every ticket records how it was created. Today the only channel is `web`, a ticket created in the app. Creating tickets from email is planned.
