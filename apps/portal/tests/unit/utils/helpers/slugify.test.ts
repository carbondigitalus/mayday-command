// Custom Modules
import { slugify } from '../../../../src/utils/helpers/slugify';

describe('slugify', () => {
    it.each([
        ['Needs parts', 'needs-parts'],
        ['  Café -- Déjà vu!  ', 'cafe-deja-vu'],
        ['Tier 2 / VIP', 'tier-2-vip'],
        ['!!!', '']
    ])('turns "%s" into "%s"', (text, slug) => {
        expect(slugify(text)).toBe(slug);
    });
});
