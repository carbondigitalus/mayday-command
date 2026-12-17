---
id: mfa
sidebar_position: 5
title: MFA
---

The second step of sign-in. See [Two-factor sign-in](../accounts/signing-in.md#two-factor-sign-in).

2 operations.

| Operation          | Who may call |
| ------------------ | ------------ |
| `POST /mfa/resend` | Anyone       |
| `POST /mfa/verify` | Anyone       |

## `POST /mfa/resend`

Replaces the pending login code with a fresh one, after the one-minute wait and within the
hourly cap. Public: the `mfaToken` from login identifies the challenge.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `mfaToken` (required).
- **Success:** 201.

## `POST /mfa/verify`

Checks the login code and, when it matches, sets the session cookie. Public: the `mfaToken`
from login identifies the challenge; 5 wrong codes and a new one must be requested.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `mfaToken` (required), `oneTimePasscode` (required).
- **Success:** 201.
