---
id: contributing
sidebar_position: 2
title: Contributing
---

Thanks for your interest in contributing. This page covers how to propose changes and open a pull request. The full guide is [`contributing.md`](https://github.com/carbondigitalus/mayday-command/blob/main/.github/contributing.md) in the repository.

## Before you start

- **Bugs:** open a Bug Report on [GitHub](https://github.com/carbondigitalus/mayday-command/issues/new/choose).
- **Features and substantial changes:** open a Feature Request first. Describe the workflow, who it affects (agents, customers or operators), and where it breaks down today. Agreeing on the approach before writing code saves everyone time.
- **Questions:** open a Support Request.
- **Security vulnerabilities:** do not open a public issue. Follow the [security policy](https://github.com/carbondigitalus/mayday-command/blob/main/.github/security.md).

Search existing issues, open and closed, before opening a new one.

## Setting up

See [Local development](./local-development.md) for prerequisites, install and running the apps.

## Branches

Branch from `main`, and name the branch for the issue's type on GitHub (feature, bug or task), a short slug of its title, and the issue number:

- `feature-[short-title]-[issue-number]` for new features and enhancements, such as `feature-ticket-search-42`.
- `bug-[short-title]-[issue-number]` for bug fixes, such as `bug-login-lockout-57`.
- `task-[short-title]-[issue-number]` for other work, such as `task-update-dependencies-63`.

The short title is lowercase, with words joined by hyphens.

## Code style

Formatting and linting use the shared configurations in `packages/prettier-config` and `packages/eslint-config`. Fix lint errors instead of suppressing them.

## Checks

Run the pre-flight checks from the repository root before you open a pull request. See [Testing](./testing.md) for what they cover. Add or update tests for the behavior you change.

## Pull requests

1. Fill out the pull request template, and link the related issue, for example `Closes #123`.
2. Keep each pull request focused on one change.
3. Write the release notes for agents, customers or operators. If operators need to do anything when upgrading, such as environment variables, database migrations or mail provider setup, explain what.
4. Add the `breaking change` label if existing installations need manual steps to upgrade.

## License

Mayday Command is licensed under the [MIT License](../license.md). By contributing, you agree that your contributions are licensed under the same terms.
