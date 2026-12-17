# @mayday-command/docs

The Mayday Command documentation site, built with [Docusaurus](https://docusaurus.io/).

Part of the `mayday-command` Turborepo. See the [root readme](../../readme.md) for monorepo-wide setup.

## Development

From the repo root:

```sh
npx turbo run start:dev --filter=@mayday-command/docs
```

Or from this directory directly:

```sh
npm run start:dev
```

The site runs on port 3020.

## Build

```sh
npm run build
```

A broken link fails the build. From the repo root, `npm run build:docs` runs the same build through Turborepo.

## Writing pages

Pages are Markdown files under `docs/`. The sidebar is generated from the folders and files there. Put a section in its own folder, with a `_category_.json` for its label and order.
