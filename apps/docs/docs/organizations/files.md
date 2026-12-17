---
id: files
sidebar_position: 5
title: Files and downloads
---

Uploaded files are stored as **assets**: organization logos and ticket attachments. Bytes live in S3-compatible private storage under keys the API generates (`assets/<random id>`), and each file has a database row with its name, content type, size and uploader.

## Upload checks

Every upload goes through the same checks, in order:

1. A file must be sent: 400, "A file is required."
2. Not over the size limit: 413, "Files can be up to N MB."
3. The type is detected from the file's **contents**, not its name or declared type, and must be allowed: 415, "That type of file is not allowed here."
4. If saving the row fails after the bytes are stored, the bytes are deleted again, so nothing is left behind.

| Kind              | Types                                  | Limit                          |
| ----------------- | -------------------------------------- | ------------------------------ |
| Organization logo | PNG, JPEG, WebP                        | 2 MB, stored as a scaled PNG   |
| Ticket attachment | PNG, JPEG, PDF, plain text, JSON, DOCX | 5 MB each, up to 5 per message |

See [Attachments](../tickets/attachments.md) and [Organizations](./organizations.md#updating-and-the-logo).

## Downloading

`GET /asset/:assetID` requires a signed-in account and answers **302** to a short-lived signed storage link, valid for **5 minutes**. The response is `Cache-Control: private, no-store` and has an empty body. The ID must be a UUID.

Who may download:

| Asset                  | Allowed                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| Any asset              | Platform admins and agents.                                                                         |
| An organization's logo | Members of that organization.                                                                       |
| A ticket attachment    | Anyone who may see the ticket, unless it is on an **internal note**, which only platform staff see. |
| An asset nothing uses  | Platform staff only.                                                                                |

An asset you may not see answers the same 404, "File not found.", as one that does not exist, so IDs cannot be used to learn what exists.
