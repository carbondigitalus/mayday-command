---
id: account
sidebar_position: 3
title: Account
---

Registering, signing in, passwords, the signed-in account, and account administration. See [Accounts and security](../accounts/roles.md).

18 operations.

| Operation                                    | Who may call                                 |
| -------------------------------------------- | -------------------------------------------- |
| `GET /account`                               | Platform admin, agent                        |
| `POST /account`                              | Signed in, even before the email is verified |
| `POST /account/activate`                     | Platform admin, agent                        |
| `DELETE /account/deactivate`                 | Platform admin, agent                        |
| `GET /account/admin`                         | Platform admin                               |
| `GET /account/admin/:accountID`              | Platform admin                               |
| `PATCH /account/admin/:accountID/activate`   | Platform admin                               |
| `PATCH /account/admin/:accountID/deactivate` | Platform admin                               |
| `PATCH /account/admin/:accountID/role`       | Platform admin                               |
| `POST /account/login`                        | Anyone                                       |
| `POST /account/logout`                       | Signed in, even before the email is verified |
| `PATCH /account/password-change`             | Signed in                                    |
| `POST /account/password-forgot`              | Anyone                                       |
| `PATCH /account/password-reset`              | Anyone                                       |
| `POST /account/register`                     | Anyone                                       |
| `GET /account/setup-admin`                   | Anyone                                       |
| `POST /account/setup-admin`                  | Anyone                                       |
| `PATCH /account/update`                      | Signed in                                    |

## `GET /account`

The ID of every account. platform:admin or platform:agent only.

- **Who may call it:** Platform admin, agent.
- **Success:** 200.

## `POST /account`

The signed-in account. Allowed before the email is verified, so onboarding can read it.

- **Who may call it:** Signed in, even before the email is verified.
- **Success:** 201.

## `POST /account/activate`

Activates the signed-in account. platform:admin or platform:agent only, until
customer self-service activation lands with the admin settings table.

- **Who may call it:** Platform admin, agent.
- **Success:** 201.

## `DELETE /account/deactivate`

Deactivates the signed-in account. platform:admin or platform:agent only, until
customer self-service deactivation lands with the admin settings table.

- **Who may call it:** Platform admin, agent.
- **Success:** 200.

## `GET /account/admin`

A page of accounts with their roles, searched by email, first or last name and filtered
by `isActive`. `isPlatformStaff=true` keeps only platform admins and agents. platform:admin only. `GET /account/admin/:accountID` adds the organizations an account belongs
to.

- **Who may call it:** Platform admin.
- **Query:** `isActive`, `isPlatformStaff`, `limit`, `page`, `search`.
- **Success:** 200.

## `GET /account/admin/:accountID`

One account by ID. platform:admin only.

- **Who may call it:** Platform admin.
- **Path:** `accountID`.
- **Success:** 200.

## `PATCH /account/admin/:accountID/activate`

Activates any account. platform:admin only.

- **Who may call it:** Platform admin.
- **Path:** `accountID`.
- **Success:** 200.

## `PATCH /account/admin/:accountID/deactivate`

Deactivates any account. platform:admin only.

- **Who may call it:** Platform admin.
- **Path:** `accountID`.
- **Success:** 200.

## `PATCH /account/admin/:accountID/role`

Sets or removes an account's platform role. platform:admin only. The
last platform admin can't be changed. An account that stops being platform staff leaves its departments and
active tickets.

- **Who may call it:** Platform admin.
- **Path:** `accountID`.
- **Body** (JSON): `role` (required).
- **Success:** 200.

## `POST /account/login`

Sets the session cookie, or returns a second-factor challenge when 2FA is due.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `email` (required), `password` (required).
- **Success:** 201.

## `POST /account/logout`

Clears the session cookie. Allowed before the email is verified.

- **Who may call it:** Signed in, even before the email is verified.
- **Success:** 201.

## `PATCH /account/password-change`

Changes the signed-in account's password and reissues the session cookie.

- **Who may call it:** Signed in.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `currentPassword` (required), `password` (required), `passwordConfirm` (required).
- **Success:** 200.

## `POST /account/password-forgot`

Emails a password reset link. Answers the same whether or not the email
exists.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `email` (required).
- **Success:** 201.

## `PATCH /account/password-reset`

Sets a new password from the emailed reset token and signs the account in.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `token` (required), `password` (required), `passwordConfirm` (required).
- **Success:** 200.

## `POST /account/register`

Creates an account and starts email verification.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `firstName` (required), `lastName` (required), `email` (required), `password` (required), `passwordConfirm` (required).
- **Success:** 201.

## `GET /account/setup-admin`

Whether the install still needs its first admin. Public, so the portal can decide
whether to show first-run setup before anyone has signed in.

- **Who may call it:** Anyone.
- **Success:** 200.

## `POST /account/setup-admin`

Creates the install's first account as platform:admin and signs it in. Refused
with 409 once an admin exists.

- **Who may call it:** Anyone.
- **Rate limit:** strict, 10 per minute then blocked for 15 minutes.
- **Body** (JSON): `firstName` (required), `lastName` (required), `email` (required), `password` (required), `passwordConfirm` (required).
- **Success:** 201.

## `PATCH /account/update`

Updates the signed-in account's first and last name.

- **Who may call it:** Signed in.
- **Body** (JSON): `firstName` (required), `lastName` (required).
- **Success:** 200.
