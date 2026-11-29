// Custom Modules
import { getWidgetCode, WidgetEntity, WidgetLogo } from '@/utils/widget/getWidgetCode';

describe('getWidgetCode', () => {
    beforeEach(() => {
        process.env.NEXT_PUBLIC_STORAGE_URL_WIDGET = 'https://cdn.example.test/widgets';
    });

    it('builds the widget as indented HTML, a logo linking to the listing', () => {
        expect(getWidgetCode({ entity: 'podcast', logo: 'black', slug: 'my-podcast' })).toBe(
            [
                '<div id="veteran-database-embed-widget">',
                '    <span class="widget-span">',
                '        <a class="widget-anchor" target="_blank" href="https://veterandb.com/podcast/my-podcast">',
                '            <img class="widget-image" src="https://cdn.example.test/widgets/logo-horizontal-black.png" style="width: 250px;" alt="Veteran Database Logo" />',
                '        </a>',
                '    </span>',
                '</div>'
            ].join('\n')
        );
    });

    it.each<WidgetEntity>(['business', 'directory', 'nonprofit', 'podcast'])(
        'links the %s widget to its listing page over https, with the // after the scheme',
        (entity) => {
            const code = getWidgetCode({ entity, logo: 'black', slug: 'the-slug' });

            expect(code).toContain(`href="https://veterandb.com/${entity}/the-slug"`);
            expect(code).not.toContain('https:veterandb');
        }
    );

    it.each<WidgetLogo>(['black', 'dark', 'light', 'white'])('uses the %s logo image', (logo) => {
        expect(getWidgetCode({ entity: 'business', logo, slug: 's' })).toContain(
            `src="https://cdn.example.test/widgets/logo-horizontal-${logo}.png"`
        );
    });

    it('is the same text every time, so what is copied is what was shown', () => {
        const options = { entity: 'nonprofit', logo: 'dark', slug: 'x' } as const;

        expect(getWidgetCode(options)).toBe(getWidgetCode(options));
    });
});
