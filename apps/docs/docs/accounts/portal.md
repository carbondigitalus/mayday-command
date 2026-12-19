---
id: portal
sidebar_position: 6
title: Account pages in the portal
---

## Pages

| Page                     | Headline                  | What it does                                                                                                                                                                                       |
| ------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/login`                 | Patching You Through…     | Email and password. A second step takes the 2FA code, with a "Resend Code (Ns)" countdown. A lockout shows its own countdown. Accepts `?invitationToken=` and accepts that invitation after login. |
| `/register`              | Join The Channel...       | Create an account, then go to `/verify/email?token=…`.                                                                                                                                             |
| `/password/forgot`       | Reestablishing Contact... | Ask for a reset link.                                                                                                                                                                              |
| `/password/reset?token=` | Recalibrating...          | Choose a new password.                                                                                                                                                                             |
| `/verify/email?token=`   |                           | Enter the 6-digit code.                                                                                                                                                                            |
| `/setup/register`        | Establishing Command...   | Create the first platform admin. See [First-run setup](../overview/first-run.md).                                                                                                                  |
| `/setup/verify`          |                           | Verify the first admin's email, then go to `/`.                                                                                                                                                    |

## Account area

| Tab           | Contents                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------- |
| Account       | First and last name are editable. The email is shown and disabled.                             |
| Security      | Password change: current password, new password, confirmation. There is no two-factor setting. |
| Invites       | Your pending invitations, with accept and decline. Empty: "You have no pending invitations."   |
| Settings      | Time zone ("Eastern Standard Time (EST)") and language ("English"), disabled placeholders.     |
| Notifications | "Coming Soon" (planned).                                                                       |

The profile menu holds My Account, Admin Settings (platform admins only) and Log out, which calls `POST /account/logout` and clears session storage.

## Route protection

On load every portal page calls `POST /account/`. If it fails, the browser goes to `/login`. Admin-area pages send anyone who is not a platform admin to `/`. Until a platform admin exists, every page except `/setup` goes to `/setup/register`, and `/setup/register` goes to `/login` afterwards. The portal checks for an admin once as it starts and remembers a yes, so this costs no API call on later page requests. See [First-run setup](../overview/first-run.md).

An organization switcher stores the chosen organization in the `mayday-command-organizationID` cookie and reloads the page.

## Onboarding

Two steps can appear as a dialog:

1. **Email** (cannot be dismissed): "Verify Your Email". It asks for the 6-digit code sent to your address and offers a resend. It blocks the whole session until the email is verified.
2. **Organization** (can be dismissed): shown on the dashboard to accounts without a platform role and without an organization, or when you choose Add Organization. "Organizations Required" offers **Create an Organization** or **I'm Joining an Organization**, and points to your pending invites.
