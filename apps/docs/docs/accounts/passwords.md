---
id: passwords
sidebar_position: 4
title: Passwords and account settings
---

## Forgotten password

Two public steps:

1. **Forgot.** Always answers with the same message, whether or not the email exists. If it does, a reset link is emailed. The token is never in the response.
2. **Reset.** `PATCH /account/password-reset` takes the token and the new password.

The link expires after `JWT_TOKEN_PASSWORD_RESET_EXPIRES_IN`. Only a hash of the latest token is stored, so only the newest link works, and only once. Resetting:

- refuses a deactivated account,
- clears failed attempts and any lockout,
- records a fresh two-factor check and the password change time (ending every other session),
- queues the password-changed email,
- signs the account in.

## Changing a password

`PATCH /account/password-change` works on the signed-in account.

- It needs the current password. A wrong one answers "Current password is incorrect. N attempts remaining." and locks after 5 attempts for 15 minutes.
- The new password and confirmation must match ("Passwords do not match.") and must differ from the current one ("New password must be different from your current password.").
- It records the change time, which ends every other session, queues the password-changed email and reissues your cookie.

## Updating your details

A signed-in account can change its first and last name. The email is shown but cannot be edited.

## Activating and deactivating

Deactivation blocks login, password reset, two-factor and verification. Today only platform admins and agents can call `DELETE /account/deactivate` and `POST /account/activate`, and they act on the signed-in account itself. Customer self-service is planned.

## Account administration

Platform admins manage every account:

| Route                                 | Purpose                                                                                                                                                                          |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /account/admin`                  | Search accounts. Filters: `search` (email, first or last name, case-insensitive), `isActive`, `isPlatformStaff`, `page`, `limit`. Returns id, names, email, `isActive` and role. |
| `GET /account/admin/:id`              | One account, with its memberships and organizations.                                                                                                                             |
| `PATCH /account/admin/:id/activate`   | Reactivate.                                                                                                                                                                      |
| `PATCH /account/admin/:id/deactivate` | Deactivate.                                                                                                                                                                      |
| `PATCH /account/admin/:id/role`       | Set `role` to a platform role or `null`. See [Roles](./roles.md#platform-admin-rules).                                                                                           |
