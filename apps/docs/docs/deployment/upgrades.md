---
id: upgrades
sidebar_position: 2
title: Upgrades
---

Mayday Command upgrades from its Git release tags, with one command. It never replaces a file you have changed. If your checkout has changes of its own, it lists them and stops before it touches anything.

## Before you start

- The install is a Git clone, and its `origin` is the Mayday Command repository.
- The checkout is on a release tag such as `v0.2.0`, or on a commit that came from one.
- Your own changes to the source are saved somewhere other than this checkout, if you have any. See [If it finds changes of your own](#if-it-finds-changes-of-your-own).

## Check first, then update

Run these from the root of the checkout. You don't need `npm run`, and you don't need `--` before the flags.

```sh
npx gulp upgrade-version
```

This is a dry run, and it is the default. It fetches the release tags, finds the release you're on and the newest one, and checks your checkout for changes of its own. Then it prints what it found and stops. Nothing in your files changes.

When the dry run looks right, run the update:

```sh
npx gulp upgrade-version --prod-run
```

It moves the checkout to the new release, runs `npm ci`, and prints what to do next.

| Flag                | Does                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `--dry-run`         | The default. Reports and stops. You can leave it out.                                              |
| `--prod-run`        | Applies the update. It can't be used together with `--dry-run`.                                    |
| `--release <x.y.z>` | The release to move to, such as `0.3.0` or `v0.3.0`. Without it, the newest release is the target. |

The updater only moves forward. It stops if the target is the release you're already on, is older, or isn't built on the one you have.

## After the update

The updater does not start your apps or run the checks for you. When it finishes, it prints these steps, in this order:

1. Run `npm run preflight` from the root of the checkout, and wait for every check to pass.
2. Start or restart the API and the portal.

## If it finds changes of your own

The updater compares your checkout with the release you're on, and counts everything that differs: files you edited, added or removed, whether you committed them or not. If it finds any, it prints them in two lists, committed and not committed, and stops with an error. It changes nothing.

To go on:

1. Save your changes on a branch of their own.
2. Put the checkout back on the release you're on.
3. Run the update.
4. Apply your branch again on top of the new release, and fix any conflicts there.

Files that Git ignores are never part of this. That includes `.env` files, so your instance configuration stays where it is.

## What it does not touch

- **Your data.** Tickets, accounts and attachments live in PostgreSQL and in your storage, not in the checkout.
- **Your configuration.** The `.env` files are ignored by Git.
- **The database.** The updater itself changes nothing in it. When the new release starts, the API updates its tables and applies any new migrations, so the database user needs permission to create tables, functions and triggers.

## If something goes wrong

If `npm ci` fails, the new release is already in place. The updater says so and prints the command that puts the checkout back, for example:

```sh
git reset --hard <the commit you were on> && npm ci
```

It prints the same command at the end of a successful update, in case pre-flight fails. If the checkout was on a detached commit, the command is `git checkout <the commit you were on> && npm ci`. The updater never rolls back by itself.

## Notes

- The updater that runs is the one in your checkout. A fix to the updater reaches you with the upgrade after the one that contains it, not with the upgrade itself.
- Only release tags of the form `vX.Y.Z` count. Pre-release tags are ignored.
- Fetching the tags updates your tag list, and nothing else.
