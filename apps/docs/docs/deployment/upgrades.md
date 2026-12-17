---
id: upgrades
sidebar_position: 2
title: Upgrades
---

:::note Planned

The upgrade command does not exist yet. This page describes the plan.

:::

The planned upgrade command uses Git release tags and records the exact commit that is installed. Before applying an upgrade, it compares the installed files with that release and reports any local changes, whether they were committed or left in the working tree.

If someone has edited, added or removed files in the application source, the updater lists the affected paths and stops before it replaces the release or runs database migrations. You can then review those changes and decide how to carry them forward.

Instance configuration, ticket data and attachments will live outside the replaceable source checkout.
