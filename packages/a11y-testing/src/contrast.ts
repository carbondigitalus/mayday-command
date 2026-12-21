/** A colour as the browser reports it: channels from 0 to 255 and an opacity from 0 to 1. */
export interface Color {
    /** Opacity from 0 (clear) to 1 (solid). Solid when left out. */
    alpha?: number;
    blue: number;
    green: number;
    red: number;
}

/** The smallest size, in pixels, at which text counts as large. */
const largeTextSize = 24;

/** The smallest size, in pixels, at which bold text counts as large. */
const largeBoldTextSize = 18.66;

/** The lightest weight that counts as bold. */
const boldWeight = 700;

/** The ratio normal text has to reach (WCAG 1.4.3). */
const normalTextRatio = 4.5;

/** The ratio large text has to reach (WCAG 1.4.3). */
const largeTextRatio = 3;

/** Reads a colour written as `#rgb`, `#rrggbb`, `rgb(r, g, b)` or `rgba(r, g, b, a)`, which covers what a browser
 * reports for a computed colour.
 * @throws Error when the text is in none of those forms. */
export function parseColor(text: string): Color {
    const value = text.trim().toLowerCase();
    const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(value);

    if (hex) {
        const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join('') : hex[1];

        return {
            blue: Number.parseInt(digits.slice(4, 6), 16),
            green: Number.parseInt(digits.slice(2, 4), 16),
            red: Number.parseInt(digits.slice(0, 2), 16)
        };
    }

    const functional = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/.exec(value);

    if (functional) {
        const [, red, green, blue, alpha, percent] = functional;

        return {
            ...(alpha === undefined ? {} : { alpha: percent ? Number(alpha) / 100 : Number(alpha) }),
            blue: Number(blue),
            green: Number(green),
            red: Number(red)
        };
    }

    throw new Error(`"${text}" is not a colour this can read. Use #rgb, #rrggbb, rgb() or rgba().`);
}

/** The brightness of a solid colour from 0 (black) to 1 (white), by the WCAG formula. */
function luminance({ blue, green, red }: Color): number {
    const [r, g, b] = [red, green, blue].map((channel) => {
        const unit = channel / 255;

        return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** What `top` looks like when it is laid over the solid colour `under`. */
function over(top: Color, under: Color): Color {
    const alpha = top.alpha ?? 1;

    return {
        blue: top.blue * alpha + under.blue * (1 - alpha),
        green: top.green * alpha + under.green * (1 - alpha),
        red: top.red * alpha + under.red * (1 - alpha)
    };
}

/** The WCAG contrast ratio between text and what is behind it, from 1 (none) to 21 (black on white). A text colour
 * with an opacity is laid over the background first. The background has to be solid. */
export function contrastRatio(foreground: Color, background: Color): number {
    const text = luminance(over(foreground, background));
    const behind = luminance(background);

    return (Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05);
}

/** Whether WCAG treats text of this size and weight as large: 24px or bigger, or 18.66px or bigger in bold. */
export function isLargeText(fontSize: number, fontWeight: number): boolean {
    return fontSize >= largeTextSize || (fontSize >= largeBoldTextSize && fontWeight >= boldWeight);
}

/** The contrast ratio text of this size and weight has to reach: 3 for large text, 4.5 for the rest. */
export function requiredRatio(fontSize: number, fontWeight: number): number {
    return isLargeText(fontSize, fontWeight) ? largeTextRatio : normalTextRatio;
}
