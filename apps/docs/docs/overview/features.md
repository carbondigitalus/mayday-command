---
id: features
sidebar_position: 1
title: What works today
---

This page lists what Mayday Command does now, and what is still planned. Later sections of these docs cover each area in detail.

## Works today

- **Tickets.** Customers open tickets for their organization and follow them in the portal. Replies take file attachments, and staff can add internal notes that customers never see.
- **Status and ownership.** Tickets have a status, a priority and a type. Resolved and pending tickets close on their own after 7 days, and closed tickets lock after 30 days. A ticket is assigned to a team and to a person. A customer's reply reopens a ticket that was pending, resolved or closed.
- **Finding work.** Search and filters cover status, priority, type, organization, team, assignee and ticket tag. Staff can work from views of all tickets, a team's tickets and their own tickets. Ticket tags are staff-only, and every ticket keeps a history of its changes.
- **Teams and access.** Platform admins and agents run the help desk. Organization admins and members are customers: admins see all of their organization's tickets, and members see the ones they opened. Invitations bring people in, and an admin area manages accounts, teams and ticket tags.
- **Accounts and security.** Registration, login, password reset, email verification, and two-factor sign-in with an emailed code. [Security and SOC 2](../operations/security.md) lists what the project provides for an operator's own controls.
- **Email notifications.** Short notices with a link to the ticket: a receipt when a ticket is created, a note when staff reply, an alert to the assignee when the customer replies or a ticket is assigned, and a message when a ticket is resolved or closed. Reply text is never sent by email.
- **API.** A REST API, described by an OpenAPI file that covers every route.
- **Upgrades.** A command-line updater that checks for changes of your own and stops before it replaces anything. See [Upgrades](../deployment/upgrades.md).

## Planned

:::note Planned

These are not built yet.

:::

- **Incoming email.** Creating and updating tickets from email, and provider webhooks.
- **A public intake form.** A form that does not need an account.
- **Installation instructions.** A written, tested setup for self-hosters. See [Self-hosting](../deployment/self-hosting.md).
- **Admin settings for the ticket timers.** The 7 and 30 day timers are fixed in the code today.
- **Notification preferences.** The Notifications tab on the account page says "Coming Soon".
