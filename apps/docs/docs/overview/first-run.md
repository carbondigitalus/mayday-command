---
id: first-run
sidebar_position: 4
title: First-run setup
---

A new install has no accounts, so nobody can sign in yet. The portal walks you through creating the first one, a platform admin.

## What happens

1. **Open the portal.** Until a platform admin exists, every portal page sends you to the setup page at `/setup/register`.
2. **Create the first account.** Enter your name, email address and password, and confirm the password. This creates the account as a platform admin and signs you in.
3. **Verify your email.** You land on `/setup/verify`, and an email with a 6-digit code is on its way to the address you gave. Enter the code. It is valid for 10 minutes, you get 5 attempts, and you can ask for a new code after 60 seconds.
4. **Start working.** Once the code is confirmed, you go to the portal's home page already signed in, and a welcome email is sent.

Setup only works while no platform admin exists. After that, `/setup/register` sends you to the login page instead, and the API refuses the setup request with a conflict error.

## When the portal checks

The portal asks the API whether an admin exists once, as it starts. If one does, the portal remembers that, and page requests make no API call for it. If none exists yet, or the API can't be reached at that moment, the portal asks again on each page request until it gets a yes.

A portal that is already running doesn't notice a database being reset. After a reset, restart the portal so it shows setup again.

## Why setup needs email

The code is sent by the API's email queue, so the API needs a working mail server configuration before this step can finish. Without one, the code never arrives and the account stays unverified.
