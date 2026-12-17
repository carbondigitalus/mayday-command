---
id: queue
sidebar_position: 3
title: Delivery, retries and the queue
---

## How email is sent

Nothing sends mail during a request. The API adds a job to a Redis queue named `email` (using BullMQ), and a worker in the API sends it, **one at a time**. Each job's data is checked by the compiler against its email type, and an unknown job name fails the job rather than being skipped.

| Setting       | Value                                  |
| ------------- | -------------------------------------- |
| Attempts      | 3 per job                              |
| Backoff       | Exponential, starting at 2 seconds     |
| After success | The job is removed.                    |
| After failure | Kept for 7 days so staff can retry it. |

A failed attempt is logged with the job's name, ID, attempt and error, **never its data**, which holds codes and tokens.

## Configuration

| Variable                                                       | Purpose                                                    |
| -------------------------------------------------------------- | ---------------------------------------------------------- |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD` | The SMTP server and its login.                             |
| `EMAIL_FROM`                                                   | The install's name, shown as the sender and in the emails. |
| `EMAIL_FROM_ADDRESS`                                           | The sender address.                                        |
| `PORTAL_URL`                                                   | Base of every link in an email.                            |
| `DB_QUEUE_HOST`, `DB_QUEUE_PORT`, `DB_QUEUE_PASSWORD`          | The Redis server for the queue.                            |
| `DB_QUEUE_PREFIX`                                              | Optional prefix for the queue's Redis keys.                |

STARTTLS is used whenever the mail server offers it, so codes and links are encrypted on the way. A local server without TLS still works, unencrypted. Templates are the Pug files in `apps/api/views/emails`, rendered in strict mode. This one connection is for transactional email only; support mailboxes are planned and will have their own.

`DB_QUEUE_PREFIX` namespaces every Redis key (`<prefix>:email:*`). Set it in a developer's own env so local jobs never reach a deployed worker watching the same Redis. Empty or unset leaves BullMQ's default prefix, `bull`, which deployed environments use.

## Cleanup

BullMQ's own expiry only runs when another job fails. So a daily job at **3 AM** also removes failed jobs older than 7 days, along with the codes and tokens in them.

## Staff tools

All six routes are for platform admins. None ever returns a job's data.

| Route                               | Purpose                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| `GET /message-queue/stats`          | How many jobs are in each state (waiting, active, completed, failed, delayed…).         |
| `GET /message-queue/failed-jobs`    | Every failed job: id, name, attempts made, failed reason, times queued and last failed. |
| `POST /message-queue/retry/:jobID`  | Retry one failed job. Unknown ID: 404, "Job with ID … not found."                       |
| `POST /message-queue/retry-all`     | Retry every failed job.                                                                 |
| `DELETE /message-queue/jobs/:jobID` | Remove one job in any state, except one a worker is running (409).                      |
| `DELETE /message-queue/failed-jobs` | Remove every failed job now, such as ones that can never succeed.                       |
