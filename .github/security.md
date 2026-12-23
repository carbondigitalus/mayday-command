# Security Policy

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, pull requests, or discussions.

Report them privately through GitHub instead:

1. Go to the [Security tab](https://github.com/carbondigitalus/mayday-command/security) of this repository.
2. Select **Report a vulnerability**.
3. Fill out the advisory form.

Only you and the maintainers can see the report.

## What to Include

- The affected area (for example, the API, the agent workspace, the customer portal, email processing, or installation and upgrades)
- The Mayday Command version or commit you tested
- Steps to reproduce the issue, or a proof of concept
- The impact you believe the issue has (for example, access to another customer's tickets)

Do not include real customer data, credentials, or ticket content in your report.

## What to Expect

The maintainers will acknowledge your report, and you'll get updates on the advisory while they investigate. Once a fix is ready, the advisory is published with credit to you, unless you'd rather stay anonymous.

## Known Advisories in Build Tooling

The pull request dependency review fails on any high-severity advisory in a new or changed dependency, with these six exceptions. All are in `domutils` and are listed in the workflow's `allow-ghsas` setting:

- [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf)
- [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj)
- [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr)
- [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762)
- [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp)
- [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w)

The fix is in `domutils` 4.1.0 and later, but Docusaurus's `cheerio` and `renderkid` need the older `domutils` API, and pinning 4.1.2 breaks both. `domutils` reaches the project only through the documentation site's build tooling (the `docs` workspace lists those Docusaurus packages as dev dependencies, and its `audit` skips dev dependencies). The site is built to static pages, and the code that uses `domutils` (the blog feed and the dev server's error pages) doesn't run on a deployed install or on content from outside the repository.

Remove these exceptions, and move the packages back to normal dependencies if you want, once Docusaurus releases a version that works with a patched `domutils`.

## Supported Versions

Mayday Command is in early development. Security fixes go to the latest release, so upgrade to it to receive them. The upgrade steps are in the [upgrade guide](https://docs.maydaycommand.com/docs/deployment/upgrades), and what the project provides for an operator's own security controls is in [Security and SOC 2](https://docs.maydaycommand.com/docs/operations/security).
