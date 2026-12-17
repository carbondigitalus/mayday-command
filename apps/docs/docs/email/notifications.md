---
id: notifications
sidebar_position: 1
title: The emails Mayday Command sends
---

Mayday Command sends ten transactional emails. Each is built from a template when its job is sent, in the install's own name (the `EMAIL_FROM` display name appears in subjects, headers and sign-offs).

## The ten emails

| Email                | Subject                                                      | Sent when                                                                                  | To                  |
| -------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------- |
| `verification`       | Verify your email for _name_                                 | An account is registered, or a new code is requested. Has the 6-digit code and a link.     | The account         |
| `welcome`            | Welcome to _name_                                            | The email address is verified. Links to sign in.                                           | The account         |
| `mfa-code`           | Your _name_ sign-in code                                     | Two-factor sign-in is due. See [Signing in](../accounts/signing-in.md#two-factor-sign-in). | The account         |
| `password-reset`     | Reset your _name_ password                                   | Someone asks for a reset link.                                                             | The account         |
| `password-changed`   | Your _name_ password was changed                             | A password is reset or changed.                                                            | The account         |
| `invitation`         | You've been invited to _name_                                | An [invitation](../organizations/invitations.md) is created.                               | The invited address |
| `ticket-received`    | [#number] We received your request: _subject_                | A ticket is created.                                                                       | The requester       |
| `ticket-reply`       | [#number] New reply: _subject_                               | Staff reply to a ticket.                                                                   | The requester       |
| `ticket-staff-alert` | [#number] _reason_: _subject_                                | A ticket needs its assignee's attention.                                                   | The assignee        |
| `ticket-status`      | [#number] Resolved: _subject_ or [#number] Closed: _subject_ | A ticket is resolved or closed.                                                            | The requester       |

Ticket email subjects always start with the ticket number, such as `[#42]`.

## What each email says

- **Verification** gives the 6-digit code and a button to the verification page. The code and link expire after the time left on the code, measured when the email is sent (such as `10 minutes`).
- **Sign-in code** warns that someone entered the account's password, gives the code and its remaining lifetime, and says to change the password if it wasn't you.
- **Password reset** has a **Reset Your Password** button and its remaining lifetime. If you didn't ask, the password won't change.
- **Password changed** says the password has changed and to contact the install immediately if it wasn't you.
- **Invitation** names who invited you, the organization (or "the support team" for a platform invitation), the role and what it allows, and has an **Accept Invitation** button and the time left.

Time left is worked out at send time and shown as whole minutes, hours or days. A delayed or retried send never claims more time than is left. Anything under a minute reads `1 minute`.

## Links and tokens

Every link points to the portal at `PORTAL_URL`. A token goes in the `token` query parameter, never in the path, so the logger's query redaction hides it. Tokens and codes appear only in email, never in API responses (see [Platform security behaviour](../accounts/platform.md)).

## Not built yet {#not-built-yet}

- **Inbound email.** Ticket emails carry no reply text, and say "Replying to this email won't reach us yet. Open the ticket to add to it." Support mailboxes and creating tickets by email are planned.
- **Notification preferences.** The portal's Notifications tab reads "Coming Soon". Today the rules on this page are fixed.
