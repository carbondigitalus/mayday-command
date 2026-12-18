/** A font the brand uses. */
export interface BrandFont {
    /** The family's name, as the font provider lists it. */
    family: string;
    /** The CSS variable holding the family the app serves, with a generic fallback. Each app sets it, because only the
     * app knows what its font loader returns. */
    variable: string;
    /** The weight the app loads. */
    weight: number;
}

/** The two roles the brand's fonts play. `display` is for headings; `body` is for everything else. */
export interface FontRoles {
    /** Text. */
    body: BrandFont;
    /** Headings. */
    display: BrandFont;
}

/** Every font the brand loads, by family. The portal's `_app.tsx` calls the font loader for each, and the family name
 * and weight must match there, because the loader needs them written out in that file. */
export const fonts: Record<'openSans' | 'roboto', BrandFont> = {
    openSans: {
        family: 'Open Sans',
        variable: '--font-opensans',
        weight: 400
    },
    roboto: {
        family: 'Roboto',
        variable: '--font-roboto',
        weight: 400
    }
};

/** Which font plays which role. `theme.css` points `--font-display` and `--font-body` at these. */
export const fontRoles: FontRoles = {
    body: fonts.roboto,
    display: fonts.openSans
};
