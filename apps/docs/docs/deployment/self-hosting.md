---
id: self-hosting
sidebar_position: 1
title: Self-hosting
---

:::note Planned

Installation instructions are not written yet. This page describes the plan.

:::

The planned setup starts from a tagged source checkout. You deploy the API and the portal separately, each with its own port and environment file.

- The API connects to PostgreSQL, Redis and S3-compatible storage, and holds the mail server credentials.
- The portal is configured with the API's URL.
- Running directly on Node.js is a first-class path. Docker is optional.

Until the installation guide is written, [Local development](../development/local-development.md) shows what the services and apps need.
