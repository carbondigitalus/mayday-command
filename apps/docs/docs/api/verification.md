---
id: verification
sidebar_position: 4
title: Verification
---

Email verification. See [Signing up and verifying your email](../accounts/signing-up.md#email-verification).

3 operations.

| Operation                          | Who may call                                 |
| ---------------------------------- | -------------------------------------------- |
| `POST /verification/email/confirm` | Anyone                                       |
| `POST /verification/email/request` | Signed in, even before the email is verified |
| `POST /verification/email/resend`  | Anyone                                       |

## `POST /verification/email/confirm`

Checks the emailed code against the verification token and, when it
matches, marks the email verified. Public, since the person may not be signed in; 5 wrong codes and it must be
requested again.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `emailVerificationToken` (required), `oneTimePasscode` (required).
- **Success:** 201.

## `POST /verification/email/request`

Sends the signed-in account a code, unless one is still live, so reloading
the portal never replaces a code already in the inbox. Allowed before the email is verified.

- **Who may call it:** Signed in, even before the email is verified.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Success:** 201.

## `POST /verification/email/resend`

Sends a fresh code after the resend wait, from the verification token alone.
Public, and accepts a lapsed token, so an expired link can still get a new code.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `emailVerificationToken` (required).
- **Success:** 201.
