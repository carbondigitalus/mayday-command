/** A HeroUI color scale: the shades a theme overrides, and its `DEFAULT` shade when it sets one. */
export interface ColorScale {
    /** The shade used where no shade is named. */
    DEFAULT?: string;
    /** A mid shade used for placeholders, hints and unselected tabs. */
    400?: string;
    /** A mid shade used for placeholders, hints and unselected tabs. */
    500?: string;
}

/** The colors HeroUI's light theme overrides. */
export interface HeroUILightColors {
    /** Error messages. */
    danger: ColorScale;
    /** Unselected tabs, placeholders and hints. */
    default: ColorScale;
    /** Hints on the page background. */
    foreground: ColorScale;
}

/** The brand's colors as hex values. */
export interface Colors {
    /** Text and the darkest surfaces. */
    black: string;
    /** The accent: buttons, highlights and selected states. */
    safetyYellow: string;
    /** The accent at one fifth strength, for quiet backgrounds. */
    safetyYellowLight: string;
    /** The page background and text on black. */
    white: string;
}

/** The brand's colors. `theme.css` carries the two yellows to Tailwind; a test fails if it disagrees with this. Black
 * and white come from Tailwind, so `theme.css` leaves them out. */
export const colors: Colors = {
    black: '#000000',
    safetyYellow: '#ffcc00',
    safetyYellowLight: '#fff5cc',
    white: '#ffffff'
};

/** HeroUI's light theme with its mid grey (`default` and `foreground` 400 and 500) and its red (`danger`) darkened so
 * that text in them passes the 4.5:1 contrast ratio on the light backgrounds they sit on. */
export const heroUILightColors: HeroUILightColors = {
    danger: {
        500: '#c70f4f',
        DEFAULT: '#c70f4f'
    },
    default: {
        400: '#6e6e76',
        500: '#63636b'
    },
    foreground: {
        400: '#6e6e76',
        500: '#63636b'
    }
};
