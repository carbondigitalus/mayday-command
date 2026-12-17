# @mayday-command/branding-config

The brand of the Mayday Command portal in one place: the name, colors, fonts and logos. To rebrand a portal, change the
values and logo files in this package.

The main entry (`@mayday-command/branding-config`) holds plain TypeScript values with no Node, Next, Tailwind or HeroUI
dependency, so any app can read them, including the planned mobile app. The web-only parts are separate:

- `@mayday-command/branding-config/theme.css`: the Tailwind theme (colors and font variables).
- `@mayday-command/branding-config/assets`: copies the logo files into an app's `public` folder.

```
assets/logo/   logos shared by every app
assets/web/    files only a website needs, such as the favicon
src/           the values
theme.css      the Tailwind theme
```
