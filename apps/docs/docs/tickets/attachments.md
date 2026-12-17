---
id: attachments
sidebar_position: 4
title: Attachments
---

A ticket's first message and every reply can carry files.

## Limits

- Up to **5 files** per message.
- Each file up to **5 MB**.
- These types are accepted: PNG, JPEG, PDF, plain text, JSON and Word (`.docx`). The older Word format (`.doc`) is not accepted.

## How the type is checked

The API reads the start of each file to find out what it really is. It does not trust the file name or what the browser says. A file whose contents are not one of the accepted types is refused, whatever its name. Plain text must be valid UTF-8, and JSON must parse to an object or a list.

## Choosing files in the portal

The attachment box takes files dropped on it or chosen with **Browse files**. Each choice adds to the files already picked, and each file has a **Remove** button. A file over a limit is refused with a message, and the others are kept. The API checks the same limits again.

## Refusals from the API

| What is wrong                     | Answer                          |
| --------------------------------- | ------------------------------- |
| A file is over 5 MB               | 413, "Files can be up to 5 MB." |
| A file's contents are not allowed | 415                             |

If any file is refused, the files of that request that were already stored are deleted again. When the ticket or reply cannot be saved after the files were stored, they are deleted too.

## Seeing and downloading attachments

On a ticket, the **Attachments** tab lists every file, oldest first, with its size, who added it and when. A file on an internal note is marked **Internal note**, and only staff see those.

A file's link is `GET /asset/{assetID}`. When the signed-in account may see the file, it answers with a redirect to a short-lived signed link that works for 5 minutes. The redirect is marked not to be cached. When the account may not see it, the answer is the same 404 as for a file that does not exist, so IDs cannot be used to find out what exists.

Who may see an attachment:

- Platform admins and agents see every attachment.
- Anyone else sees an attachment when they may see its ticket, unless it is on an internal note.
