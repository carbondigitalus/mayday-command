---
id: signing-up
sidebar_position: 2
title: Signing up and verifying your email
---

## First-run setup

`GET /account/setup-admin` is public and answers whether setup is still required (`setupRequired`). `POST /account/setup-admin` creates the first platform admin, signs them in and starts email verification. It works only while no platform admin exists; afterwards it answers 409. A database advisory lock stops two requests creating two admins. The portal side is described in [First-run setup](../overview/first-run.md).

## Registering

`POST /account/register` takes first name, last name, email, password and password confirmation.

- The email is stored in lowercase and must be unique.
- A password and confirmation that differ are refused with 403, "Passwords do not match."
- A duplicate email is refused with 403, "User already exists. Please register with a new email address or reset your password."
- Registering does **not** sign you in. The response holds the new account and an `emailVerificationToken`, which the portal passes to the verification page.

The new account has no platform role and no organization. Registering from an invitation link carries the invitation through to login so it can be accepted.

## Password rule

Applied when registering, resetting and changing a password:

- 12 to 60 characters,
- at least one uppercase letter, one lowercase letter and one number,
- at least one of `! @ # $ % ^ & * ( ) - _ + .`

Login does not apply the rule, and neither does the current-password field when changing a password. Passwords are stored hashed with argon2.

## Email verification

An account must verify its email before it can use most of the API. Until then a signed-in call is refused with 403, "Verification required: email." Three routes work unverified: `POST /account`, `POST /account/logout` and `POST /verification/email/request`.

| Rule           | Value                                      |
| -------------- | ------------------------------------------ |
| Code           | 6 digits, emailed, stored hashed           |
| Lifetime       | 10 minutes                                 |
| Wrong attempts | 5; the fifth wrong attempt clears the code |
| Resend wait    | 60 seconds                                 |

| Route                              | Access                                                 |
| ---------------------------------- | ------------------------------------------------------ |
| `POST /verification/email/request` | Signed in. Issues a code only when none is still live. |
| `POST /verification/email/resend`  | Public. Accepts a token that has lapsed.               |
| `POST /verification/email/confirm` | Public. Marks the email verified.                      |

All three are rate limited strictly (see [Signing in](./signing-in.md#rate-limits)), and a deactivated account is refused.

Confirming queues the welcome email and counts as a fresh two-factor check, so the first login afterwards does not ask for a code.

## Verification records

A verified address is recorded on the account as a record with a type, a provider and a status. Only one of each is used today: type `email`, provider `otp` (a one-time code) and status `verified`. A record exists only once verification succeeds, so an unverified address simply has no record. A `phone` type exists but nothing verifies phone numbers yet.
