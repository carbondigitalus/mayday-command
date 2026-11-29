/** The listings that offer a website widget. */
export type WidgetEntity = 'business' | 'directory' | 'nonprofit' | 'podcast';

/** The logo colors the widget comes in, matching the `logo-horizontal-<color>.png` images in the widget storage. */
export type WidgetLogo = 'black' | 'dark' | 'light' | 'white';

interface WidgetOptions {
    entity: WidgetEntity;
    logo: WidgetLogo;
    /** Slug of the listing the widget links to. */
    slug: string;
}

/** The HTML for a listing's website widget, ready to paste into a site: a logo that links to the listing. */
export function getWidgetCode({ entity, logo, slug }: WidgetOptions): string {
    const logoURL = `${process.env.NEXT_PUBLIC_STORAGE_URL_WIDGET}/logo-horizontal-${logo}.png`;

    return [
        '<div id="veteran-database-embed-widget">',
        '    <span class="widget-span">',
        `        <a class="widget-anchor" target="_blank" href="https://veterandb.com/${entity}/${slug}">`,
        `            <img class="widget-image" src="${logoURL}" style="width: 250px;" alt="Veteran Database Logo" />`,
        '        </a>',
        '    </span>',
        '</div>'
    ].join('\n');
}
