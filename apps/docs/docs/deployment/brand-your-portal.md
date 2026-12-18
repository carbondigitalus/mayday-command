---
id: brand-your-portal
sidebar_position: 3
title: Brand your portal
---

The portal's name, colors, fonts and logos live in one package, `packages/branding-config`. Change the values and files there, restart the portal, and your brand shows in its pages, browser tab, link previews and loading screen.

The package brands the portal only. The public website (`apps/web`) and this documentation (`apps/docs`) are Mayday Command's own sites. A self-hosted install doesn't need either, so they don't read the package.

## What is in the package

| File                     | What it holds                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| `src/brand.ts`           | The product's name, the company's legal name, a one-sentence description, and a contact email |
| `src/colors.ts`          | The brand colors, and the colors that override HeroUI's light theme                           |
| `theme.css`              | The same brand colors and the font variables, as a Tailwind theme                             |
| `src/fonts.ts`           | The two fonts and which one is for headings and which for text                                |
| `src/logos.ts`           | Each logo's file name, size and description                                                   |
| `assets/logo/`           | The logo images                                                                               |
| `assets/web/favicon.ico` | The icon browsers show in the tab                                                             |

## Change the name

Edit `brand` in `src/brand.ts`. The portal uses these values for:

- The name in every page title, such as `Login | Your Name`, the invitation page and the first-run onboarding text.
- The description, name and legal name in link previews and in the data search engines read.
- The contact email in that search engine data.

Emails come from the API, not the portal. Set the API's `EMAIL_FROM` setting to the same name, so emails match. See [Configuration](../operations/configuration.md).

## Change the colors

Edit `colors` in `src/colors.ts`:

- `safetyYellow` is the accent: buttons, highlights and selected tabs.
- `safetyYellowLight` is the accent at one fifth strength, for quiet backgrounds.
- `black` and `white` are the text and page colors.

`theme.css` carries the two yellows to Tailwind, where they become classes such as `bg-safetyYellow`. Change the value in both files. A test fails if they disagree. Black and white come from Tailwind.

`heroUILightColors` darkens HeroUI's grey and red so that hints, placeholders and error messages are easy to read on white. If you change them, keep their contrast with white at 4.5 to 1 or higher.

## Change the logos

Replace a file in `assets/logo/` with an image of the same name. If its width or height is different, update that logo's entry in `src/logos.ts` too.

| Logo              | File                        | Where the portal uses it                                        |
| ----------------- | --------------------------- | --------------------------------------------------------------- |
| `horizontalBlack` | `logo-horizontal-black.png` | The header, and any organization that hasn't uploaded a logo    |
| `horizontalWhite` | `logo-horizontal-white.png` | The sign-in card, the loading screen and the first-paint splash |
| `openGraphFB`     | `open-graph-fb-logo.png`    | Link previews on Facebook and other sites that read Open Graph  |
| `openGraphX`      | `open-graph-x-logo.png`     | Link previews on X                                              |
| `knowledgeGraph`  | `knowledge-graph-logo.png`  | The image search engines use for your organization              |
| `seoSchema`       | `seo-schema-logo.png`       | The small logo search engines show beside your name             |
| `favicon`         | `favIcon.png`               | Not used by a portal page today                                 |
| `iconBlack`       | `icon-black.png`            | Not used by a portal page today                                 |

Replace `assets/web/favicon.ico` for the browser tab icon.

The portal copies these files into its own `public/img` folder every time it starts or builds. Those copies aren't committed. Edit the files in the package, not the copies.

## Change the fonts

The portal loads its fonts with Next's Google Fonts loader in `apps/portal/src/pages/_app.tsx`. Next needs each font's family and weight written out in that file, so to change a font:

1. Change the font loader call in `_app.tsx`.
2. Change the matching entry in `src/fonts.ts`, so the package records what the portal loads.

`theme.css` points `--font-display` and `--font-body` at the two fonts. Headings use the display font, and all other text uses the body font. The `font-display` and `font-body` classes are there for the places that need one or the other.

The portal loads each font in one weight, 400. Bold text is the browser's own bolding of that weight. To get true bold, add the 700 weight to the font loader call in `_app.tsx`.

## Apply your changes

Restart the portal from the repository root, with `npm run start:dev`, or build it with `npm run build:portal`. Both rebuild the package first. The portal's `NEXT_PUBLIC_PORTAL_URL` setting must be your portal's address, because link previews and search engine data link to the images with it. See [Configuration](../operations/configuration.md).

To check the package, run:

```sh
npm run test:unit --workspace=@mayday-command/branding-config
```

The tests check that:

- Each color pair the portal uses has enough contrast to read.
- Every logo file exists, is listed, and is the size `src/logos.ts` says.
- `theme.css` and the package's colors and fonts agree.
- The files are copied correctly.

They run with the rest of the [pre-flight checks](../development/testing.md).

:::note Planned

A mobile app is planned. It will read the same package. The package's main entry has no web or Node dependencies, and the logo images are shared, so one change brands both.

:::
