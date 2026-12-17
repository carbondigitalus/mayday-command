---
id: signing-in
sidebar_position: 3
title: Signing in and sessions
---

## Logging in

`POST /account/login` takes an email (case-insensitive) and a password.

- A wrong email or password answers 403, "Email or password incorrect." The message is the same for both.
- A deactivated account is told "Account is deactivated." (403), but only after the password was correct.
- On success the API sets the session cookie and records the last login time. When two-factor is due it returns a challenge instead (see [Two-factor sign-in](#two-factor-sign-in)).

## Lockout

A wrong password reserves an attempt before the comparison, atomically, so parallel guesses cannot sneak past the limit. The fifth wrong password locks the account for 15 minutes. While locked the answer is 429 with `retryAfterSeconds` and the message "Too many incorrect passwords. Please try again in N minutes." The counter resets on lock and on success.

Changing a password has its own counter with the same 5 attempts and 15 minutes.

## Rate limits {#rate-limits}

- **Default:** 120 requests per minute per client (IPv6 clients are grouped by /64).
- **Strict routes:** 10 requests per 60 seconds, then blocked for 15 minutes. These are login, register, password change, password forgot, password reset, `POST /account/setup-admin`, MFA verify and resend, and verification confirm, request and resend.

Blocked calls answer 429 with a `Retry-After` header.

## The session cookie

The session is an encrypted JWT in an httpOnly cookie.

| Setting    | Value                         |
| ---------- | ----------------------------- |
| Name       | `COOKIE_NAME`                 |
| Domain     | `COOKIE_DOMAIN`               |
| Production | `SameSite=None; Secure`       |
| Otherwise  | `SameSite=Lax`, not secure    |
| Lifetime   | `JWT_TOKEN_ACCESS_EXPIRES_IN` |

`POST /account/logout` clears the cookie.

A session is rejected with **401** when the cookie is missing or invalid, the token is of the wrong type, the account no longer exists, the account is deactivated ("Account is deactivated."), or the token was issued before the last password change ("Your password was changed. Please log in again."). Problems with any other token, such as an emailed link, answer **403**: "Invalid token." or a message saying that kind of token has expired.

## Token types

Five kinds of token exist, each signed with its own secret and checked by a type claim: access (`access-token`), email verification (`email-verify-token`), invitation (`invitation-token`), MFA challenge (`mfa-challenge-token`) and password reset (`password-reset-token`). Invitation tokens last as long as the invitation (7 days); the others use their `JWT_TOKEN_*_EXPIRES_IN` variable.

## Two-factor sign-in

The only method today is a code sent by email. It is required when the account has a usable method (a verified email) and its last check is older than `MFA_REVALIDATION_DAYS` (30 when unset or not a positive number), or has never happened. Verifying email, resetting a password and completing a code check all count as a fresh check.

The challenge response is `{ mfaRequired, mfaToken, method, destination, resendAvailableAt }`, where `destination` is masked, such as `a***@example.com`.

| Rule            | Value                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| Code            | 6 digits, 10 minutes                                                                                            |
| Wrong attempts  | 5 ("Incorrect code. N attempts remaining.", then "Too many incorrect attempts. Please request a new code.")     |
| Resend wait     | 60 seconds ("Please wait N seconds…", 429)                                                                      |
| Cap             | 5 challenges per account per hour, resends included ("Too many login codes requested. Please try again later.") |
| Challenge token | `JWT_TOKEN_MFA_CHALLENGE_EXPIRES_IN`                                                                            |

- Logging in again while a challenge is live reuses it.
- A resend replaces the code and invalidates the old one, but still counts toward the hourly cap.
- A correct code deletes the account's challenges, records the check and the login, and sets the cookie.

Routes: `POST /mfa/verify` and `POST /mfa/resend`, both public and strictly rate limited.
