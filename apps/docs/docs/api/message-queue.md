---
id: message-queue
sidebar_position: 12
title: Message Queue
---

Staff tools for the email queue. See [Delivery, retries and the queue](../email/queue.md#staff-tools).

6 operations.

| Operation                           | Who may call   |
| ----------------------------------- | -------------- |
| `GET /message-queue/failed-jobs`    | Platform admin |
| `DELETE /message-queue/failed-jobs` | Platform admin |
| `GET /message-queue/stats`          | Platform admin |
| `DELETE /message-queue/jobs/:jobID` | Platform admin |
| `POST /message-queue/retry-all`     | Platform admin |
| `POST /message-queue/retry/:jobID`  | Platform admin |

## `GET /message-queue/failed-jobs`

Every failed email job, summarized without its data. Platform admin only.

- **Who may call it:** Platform admin.
- **Success:** 200.

## `DELETE /message-queue/failed-jobs`

Removes every failed email job now. Platform admin only.

- **Who may call it:** Platform admin.
- **Success:** 200.

## `GET /message-queue/stats`

How many email jobs are in each state. Platform admin only.

- **Who may call it:** Platform admin.
- **Success:** 200.

## `DELETE /message-queue/jobs/:jobID`

Removes one job, unless a worker is running it. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `jobID`.
- **Success:** 200.

## `POST /message-queue/retry-all`

Retries every failed email job. Platform admin only.

- **Who may call it:** Platform admin.
- **Success:** 201.

## `POST /message-queue/retry/:jobID`

Retries one failed job. Platform admin only.

- **Who may call it:** Platform admin.
- **Path:** `jobID`.
- **Success:** 201.
