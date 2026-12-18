// Custom Modules
import { brand } from './brand';

/** A logo image. */
export interface Logo {
    /** Text for people who can't see the image. */
    alt: string;
    /** The file's name inside `assets/logo`. */
    file: string;
    /** The image's height in pixels. */
    height: number;
    /** Where a website serves the file, once it has been copied into the app's `public` folder. */
    path: string;
    /** The image's width in pixels. */
    width: number;
}

/** A file only a website needs. */
export interface WebFile {
    /** The file's name inside `assets/web`. */
    file: string;
    /** Where a website serves the file, once it has been copied into the app's `public` folder. */
    path: string;
}

/** The folder, below `public`, where a website serves the logos. */
export const logoPathPrefix = '/img/logo';

/** The folder, below `public`, where a website serves files that aren't logos. */
export const webPathPrefix = '/img';

/** Describes one file in `assets/logo`. */
function defineLogo(file: string, width: number, height: number): Logo {
    return { alt: `${brand.name} Logo`, file, height, path: `${logoPathPrefix}/${file}`, width };
}

/** Every logo, by what it is for. Width and height are the image's own, and a test checks them against the files. To
 * rebrand, replace the file in `assets/logo` with one of the same name and size. */
export const logos = {
    /** The square icon for places that need a PNG favicon. */
    favicon: defineLogo('favIcon.png', 512, 512),
    /** The wide logo for light backgrounds, such as the portal's header. */
    horizontalBlack: defineLogo('logo-horizontal-black.png', 1500, 738),
    /** The wide logo for dark backgrounds, such as the sign-in page and the loading screen. */
    horizontalWhite: defineLogo('logo-horizontal-white.png', 1500, 738),
    /** The tall icon on its own, in black. */
    iconBlack: defineLogo('icon-black.png', 1500, 4354),
    /** The image search engines use for the organization. */
    knowledgeGraph: defineLogo('knowledge-graph-logo.png', 1200, 630),
    /** The link preview image for Facebook and other Open Graph readers. */
    openGraphFB: defineLogo('open-graph-fb-logo.png', 1640, 856),
    /** The link preview image for X. */
    openGraphX: defineLogo('open-graph-x-logo.png', 300, 157),
    /** The small logo search engines show next to the organization's name. */
    seoSchema: defineLogo('seo-schema-logo.png', 120, 120)
};

/** The favicon browsers ask for by default. A website only. */
export const webFavicon: WebFile = {
    file: 'favicon.ico',
    path: `${webPathPrefix}/favicon.ico`
};
