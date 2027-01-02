---
id: privacy
sidebar_position: 5
title: Privacy and personal data
---

This page lists the personal data Mayday Command holds, who can see it, how long it is kept, and what an operator does when a person asks to see, correct or remove theirs. Each statement was checked by reading the code and by running the API against throwaway databases, and the results are on a [public issue](https://github.com/carbondigitalus/mayday-command/issues/66). The software is not certified against ISO/IEC 27701, which is a standard for managing personal data. This page uses it as guidance, and it does not claim the software meets it.

You host Mayday Command, so you decide why and how the data is used, and the project never receives a copy. A search of the API, portal and website code found no analytics or error-tracking service. Privacy law and your own promises to customers are yours to meet. This page describes what the software does to help, and where it does not.

A short version is in the [Privacy section of the security page](security.md#privacy).

The claims describe the code on the `main` branch on 2026-12-27, which includes changes made after v0.3.0 and ships in the next release. If you run an older release, upgrade first.

**On this page:** [What personal data is held](#what-personal-data-is-held), [Who sees it and how long it is kept](#who-sees-it-and-how-long-it-is-kept), [What the software discloses](#what-the-software-discloses), [Answering a person's request](#answering-a-persons-request), [Clearing other copies](#clearing-other-copies), [Known limitations](#known-limitations) and [How this was checked](#how-this-was-checked).

## What personal data is held

| Record                | Personal data                                                                                                            | Other copies                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| **Account**           | First and last name, email, an optional phone number, role, active flag, password hash, last sign-in and last 2FA times  | Request log, failed email jobs                                           |
| **Invitation**        | The invited email, the role, the organization and who sent it                                                            | Request log, failed email jobs                                           |
| **Requester**         | Not a separate record. A ticket's requester, creator and assignee are accounts                                           | As for accounts                                                          |
| **Ticket**            | Subject, requester, creator, assignee and the ticket's history of changes                                                | Request log, failed email jobs (recipient email, first name and subject) |
| **Notes and replies** | The text, the author and whether it is an internal note                                                                  | Request log, including internal notes                                    |
| **Attachments**       | File name, type, size, the account that uploaded it, and the file in the storage bucket                                  | Storage bucket only. The file name does not reach the log                |
| **Connected inbox**   | Not built yet, so nothing is held                                                                                        | None                                                                     |
| **Audit record**      | The account that acted, the account affected, the organization and the role or invitation concerned. No names, no emails | None                                                                     |

The other copies are:

- **Failed email jobs.** The queue keeps a failed job for 7 days. The job holds the recipient's email, first name and, for ticket emails, the ticket subject. A completed job is removed at once.
- **The request log.** It goes to the console only. It records the method, URL and body of every request, so emails, the organization name, ticket subjects, ticket text, replies and internal notes appear in it. Passwords, tokens and codes are redacted. It records no IP address and no user agent. See [Logging](services.md#logging).
- **Your backups,** which the software does not make, and **your mail provider,** which receives every email the API sends.

## Who sees it and how long it is kept

| Record                   | Who sees it                                                                                                         | Kept                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Account**              | The person. Organization admins and platform staff see name and email in member lists. Platform admins see the rest | Kept. Deactivating an account sets a flag and removes nothing                                                                   |
| **Invitation**           | The invitee, the organization's admins and platform staff                                                           | Expires after 7 days, and the row is kept. Nothing deletes it                                                                   |
| **Ticket and replies**   | The requester, the organization's admins and platform staff. Internal notes: platform staff only                    | Kept. The ticket timers close resolved and pending tickets after 7 days and lock closed ones after 30. Nothing deletes a ticket |
| **Attachment**           | Whoever may see its ticket, never from an internal note                                                             | Kept. A replaced organization logo is deleted                                                                                   |
| **Failed email job**     | The failed-jobs view for platform admins shows its ID, name and error, never its data                               | 7 days, then a daily job at 3 AM removes it                                                                                     |
| **Two-factor challenge** | Nobody                                                                                                              | Deleted when it is passed, and stale ones an hour later when the next is issued                                                 |
| **Two-factor skip**      | Nobody                                                                                                              | `MFA_REVALIDATION_DAYS`, 30 days by default                                                                                     |
| **Audit record**         | No route reads it. Read it with SQL                                                                                 | Forever, by design. The table refuses updates and deletes                                                                       |

There is no setting for how long tickets, accounts or invitations are kept. The only settings that touch these records are `MFA_REVALIDATION_DAYS`, the token lifetimes starting with `JWT_` and the `DB_QUEUE_` connection. See [Configuration](configuration.md).

Removing someone from an organization does not remove what they wrote. Their tickets, replies and attachments stay, and the organization's admins and platform staff can still see them. The person can no longer open them.

## What the software discloses

- **Between organizations.** A person in one organization cannot read, change or list another organization's tickets, members, invitations or files. A ticket they may not see answers 404, the same as one that does not exist. A person who belongs to no organization gets 403 on every ticket route.
- **Inside an organization.** A member sees only the tickets they requested. Organization admins also see the member list with names and emails, which members do not.
- **Emails.** A notification carries first names, the other person's full name, the ticket number and subject, the organization name and the inviter's name. It never carries the text of a message.
- **Error answers.** Errors name a field, never the value sent. A wrong sign-in does not say whether the email has an account, but some differences still show it, and registering with an existing email says so ([#178](https://github.com/carbondigitalus/mayday-command/issues/178)).
- **Responses.** Creating an invitation returns the sender's own full account record, including phone and sign-in times, to the sender. The portal does not need it ([#191](https://github.com/carbondigitalus/mayday-command/issues/191)).

## Answering a person's request

The application supports some of these steps. The rest are SQL that you run. Back up first, try the statements on a copy of the database, and run each group in a transaction. These statements change the data for good.

### Finding what you hold about a person

A platform admin finds an account by email or name with [`GET /account/admin?search=`](../api/account.md) and reads its detail, including the organizations it belongs to. An organization admin sees only their own organization's [member list](../organizations/organizations.md). The tables above list where else the person appears: their tickets, replies and attachments, invitations to their address, audit rows that name their account ID, the request log, failed email jobs and your backups.

There is no export. Ticket exports are waiting on a decision about the feature. Until then, read the records with SQL from the tables named above.

### Correcting it

A person can change their own first and last name with `PATCH /account/update`. The new name shows on all of their earlier messages at once, because names are read when a ticket is shown. Nothing changes an email address or a phone number through the application, and staff cannot edit another person's account ([#192](https://github.com/carbondigitalus/mayday-command/issues/192)). To correct one, update the `account` row.

### Ending someone's access

- **Deactivate the account.** A platform admin calls `PATCH /account/admin/:accountID/deactivate`. The person's session ends at once, they cannot sign in, and a later staff reply sends them no email. A customer cannot deactivate their own account. Nothing is removed: the name and email stay in member lists, in admin search and on their tickets.
- **Remove a membership.** An organization admin or platform staff calls `DELETE /organization/:organizationID/member/:accountID`. The person loses access to that organization and its tickets straight away. Their tickets stay.

### Erasing a person

The database will not delete an account that tickets, messages, attachments or invitations still point to. The supported way to erase a person is to anonymize the account in place. The thread stays readable for everyone else, with the person shown as "Erased Person" ([#193](https://github.com/carbondigitalus/mayday-command/issues/193)).

If the person holds a platform role, remove it first with [`PATCH /account/admin/:accountID/role`](../api/account.md), so that the change is in the audit history, and keep at least one platform admin. Then run this, with the person's account ID and the email address as stored. The `password` value is a valid argon2 hash of a random value that nobody knows, so nobody can sign in with it, and a sign-in attempt gets the normal "Email or password incorrect." answer:

```sql
BEGIN;

UPDATE account
SET email = 'erased-' || id || '@invalid.example',
    "firstName" = 'Erased',
    "lastName" = 'Person',
    phone = NULL,
    "isActive" = false,
    password = '$argon2id$v=19$m=65536,t=3,p=4$62NymKElMzSnAoTpIq+qgA$s8NasypHVS/EaWYKU37yIcIn0a2B8xV8dTyaTFjFUFY',
    "passwordResetToken" = NULL,
    "oneTimePasscode" = NULL,
    "oneTimePasscodeExpiration" = NULL,
    "lastLoginAt" = NULL,
    "lastMFAValidatedAt" = NULL,
    "passwordChangedAt" = NULL,
    verifications = NULL
WHERE id = '<account ID>';

DELETE FROM membership WHERE "accountId" = '<account ID>';
DELETE FROM mfa_challenge WHERE "accountId" = '<account ID>';
DELETE FROM invitation WHERE "invitedEmail" = '<email as stored>';

COMMIT;
```

The audit history keeps the account's ID and nothing else about the person. It has no names or emails, so it needs no change, and it refuses edits.

### Deleting a ticket

There is no way to delete a ticket in the application ([#194](https://github.com/carbondigitalus/mayday-command/issues/194)). Deleting by hand takes the attachments first, then the events, the messages and the ticket. The database removes each attachment's link rows and the ticket's tag links for you, but it does not remove the files from the storage bucket. First note the files:

```sql
SELECT a."storageKey"
FROM asset a
JOIN ticket_message_attachment_list_asset j ON j."assetId" = a.id
JOIN ticket_message m ON m.id = j."ticketMessageId"
WHERE m."ticketId" = '<ticket ID>';
```

Then delete the rows, and then delete each file in that list from the bucket with your storage tool:

```sql
BEGIN;

DELETE FROM asset
WHERE id IN (
    SELECT j."assetId"
    FROM ticket_message_attachment_list_asset j
    JOIN ticket_message m ON m.id = j."ticketMessageId"
    WHERE m."ticketId" = '<ticket ID>'
);
DELETE FROM ticket_event WHERE "ticketId" = '<ticket ID>';
DELETE FROM ticket_message WHERE "ticketId" = '<ticket ID>';
DELETE FROM ticket WHERE id = '<ticket ID>';

COMMIT;
```

Deactivating an organization does not delete anything. The organization becomes read only for its customers, and its tickets and files stay where they are.

### Mailboxes

Support mailboxes are not built yet, so there is nothing to disconnect and no mail from one is held. When they arrive, the controls for them will be added with that work.

## Clearing other copies

Removing the records does not remove the copies around them. They belong to you:

| Copy                  | What to do                                                                                                                                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Failed email jobs** | They clear themselves after 7 days. A platform admin can clear them sooner with [`DELETE /message-queue/failed-jobs`](../api/message-queue.md).                                                                                                    |
| **Request log**       | Delete or expire the log lines where you keep them. The API writes nothing to disk, so this is wherever your host, container platform or log service stores console output ([#183](https://github.com/carbondigitalus/mayday-command/issues/183)). |
| **Backups**           | A backup keeps what the database held when it was taken. Decide how long you keep them, and rotate them out. Restoring an old one brings an erased person back, so anonymize them again after a restore.                                           |
| **Mail provider**     | The provider keeps the copy of each email the API sent, for as long as its own settings say. Clear or expire it there.                                                                                                                             |
| **Storage bucket**    | Delete files by hand after you delete their rows. A file with no row is never cleaned up.                                                                                                                                                          |
| **Audit history**     | It holds account IDs, not names or emails, and it refuses changes. Leave it alone, and keep it in your backups.                                                                                                                                    |

Invitations to people who never signed up hold only an email address, and nothing removes them ([#195](https://github.com/carbondigitalus/mayday-command/issues/195)). To clear the old ones yourself, delete invitations that expired, were declined or were revoked more than 30 days ago:

```sql
DELETE FROM invitation
WHERE (status IN ('declined', 'expired', 'revoked') AND "updatedOn" < now() - interval '30 days')
   OR (status = 'pending' AND "expiresAt" < now() - interval '30 days');
```

## Known limitations

These were found while checking personal data handling. Each is filed as an issue unless it says otherwise.

- Sign-in, password reset and registration reveal whether an email has an account. [#178](https://github.com/carbondigitalus/mayday-command/issues/178)
- The request log records ticket subjects, ticket text and email addresses. [#183](https://github.com/carbondigitalus/mayday-command/issues/183)
- Creating an invitation returns the sender's whole account record. [#191](https://github.com/carbondigitalus/mayday-command/issues/191)
- An email address and a phone number cannot be corrected, and staff cannot edit another person's account. [#192](https://github.com/carbondigitalus/mayday-command/issues/192)
- A person cannot be erased in the application. Anonymizing by hand is the only way. [#193](https://github.com/carbondigitalus/mayday-command/issues/193)
- A ticket, a message or an attachment cannot be deleted in the application, and deleting the rows by hand leaves the files in the bucket. [#194](https://github.com/carbondigitalus/mayday-command/issues/194)
- Invitations are never deleted, so the invited emails stay forever. [#195](https://github.com/carbondigitalus/mayday-command/issues/195)
- Ticket exports are not built. This waits on a decision about the feature.
- A member who is removed from an organization cannot open their own old tickets, and there is no way for them to get a copy.
- There are no settings for how long tickets, accounts or invitations are kept.

## How this was checked

The results were recorded as four comments on [issue 66](https://github.com/carbondigitalus/mayday-command/issues/66), each with how to repeat it:

1. [The personal data inventory and copies](https://github.com/carbondigitalus/mayday-command/issues/66#issuecomment-8123614419), traced through the queue, the logs, the storage bucket and the audit history.
2. [Purpose, recipients, retention and disclosures](https://github.com/carbondigitalus/mayday-command/issues/66#issuecomment-8123840534), from the code and from calls made as each role.
3. [Access across organizations, and finding, correcting and removing a person](https://github.com/carbondigitalus/mayday-command/issues/66#issuecomment-8127517221), with two organizations, a former member and a shared thread.
4. [Deletion, deactivation and residual copies](https://github.com/carbondigitalus/mayday-command/issues/66#issuecomment-8294823611), including what the database lets an operator remove.
