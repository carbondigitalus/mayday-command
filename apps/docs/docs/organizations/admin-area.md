---
id: admin-area
sidebar_position: 6
title: The admin area
---

The admin area is a separate part of the portal for platform admins. Open it from **Admin Settings** in the profile menu; anyone else is sent back to `/`. Its menu holds **Accounts**, **Departments** and **Tags**, and **Back to App**. `/admin` has no page of its own and forwards to **Accounts**.

## Accounts

**Account Search** (`GET /account/admin`) has a search box ("Name or email") and a Status filter (Active or Deactivated), with pages of 25. The portal does not offer the API's staff-only filter here. See [Account administration](../accounts/passwords.md#account-administration).

An account's page shows:

- the **platform role** (or "No platform role") and the **account status**,
- a **Deactivate** or **Reactivate** button,
- **Change platform role**, a menu with each platform role and "No platform role", which asks for confirmation before removing a role,
- the account's **organizations**, each with its role and a **Make Admin** or **Make Member** button. "This account does not belong to any organizations." when there are none.

Removing a platform role releases the account from departments and active tickets, and the last platform admin cannot be changed. See [Roles and permissions](../accounts/roles.md#platform-admin-rules).

## Departments and tags

See [Departments](./departments.md#in-the-portal) and [Tags](./tags.md#in-the-portal).

## Not built yet

A settings page for the values that are fixed in code today, such as the ticket timers, is planned.
