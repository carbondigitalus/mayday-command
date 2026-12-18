// NPM Modules
import { heroui } from '@heroui/react';

// Shared Modules
import { heroUILightColors } from '@mayday-command/branding-config';

/** HeroUI's theme, with the brand's light-theme colors from `packages/branding-config`: its mid grey (`default-400`/`500`
 * and `foreground-400`/`500`, used for unselected tabs, placeholders and hints) and its red (`danger`, used for error
 * messages) are darkened so that text in them passes the 4.5:1 contrast ratio on the light backgrounds they sit on. */
export default heroui({
    themes: {
        light: {
            colors: heroUILightColors
        }
    }
});
