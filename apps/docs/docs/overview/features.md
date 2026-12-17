---
id: features
sidebar_position: 1
title: What works today
---

This page lists what Mayday Command does now, and what is still planned. Later sections of these docs cover each area in detail.

## Works today

- **Tickets.** Customers open tickets for their organization and follow them in the portal. Replies take file attachments, and staff can add internal notes that customers never see.
- **Status and ownership.** Tickets have a status, a priority and a type. Resolved and pending tickets close on their own after 7 days, and closed tickets lock after 30 days. A ticket is assigned to a department and to a person. A customer's reply reopens a ticket that was pending, resolved or closed.
- **Finding work.** Search and filters cover status, priority, type, organization, department, assignee and tag. Staff can work from views of all tickets, a department's tickets and their own tickets. Tags are staff-only, and every ticket keeps a history of its changes.
- **Teams and access.** Platform admins and agents run the help desk. Organization admins and members are customers: admins see all of their organization's tickets, and members see the ones they opened. Invitations bring people in, and an admin area manages accounts, departments and tags.
- **Accounts and security.** Registration, login, password reset, email verification, and two-factor sign-in with an emailed code.
- **Email notifications.** Short notices with a link to the ticket: a receipt when a ticket is created, a note when staff reply, an alert to the assignee when the customer replies or a ticket is assigned, and a message when a ticket is resolved or closed. Reply text is never sent by email.
- **API.** A REST API, described by an OpenAPI file that covers every route.

## Planned

:::note Planned

These are not built yet.

:::

- **Incoming email.** Creating and updating tickets from email, and provider webhooks.
- **A public intake form.** A form that does not need an account.
- **Installation instructions.** A written, tested setup for self-hosters. See [Self-hosting](../deployment/self-hosting.md).
- **The upgrade workflow.** A command-line updater. See [Upgrades](../deployment/upgrades.md).
- **Admin settings for the ticket timers.** The 7 and 30 day timers are fixed in the code today.
- **Notification preferences.** The Notifications tab on the account page says "Coming Soon".
