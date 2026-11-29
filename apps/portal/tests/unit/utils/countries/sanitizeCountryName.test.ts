// Custom Modules
import { sanitizeCountryName } from '@/utils/countries/sanitizeCountryName';

/** Garbles a name the way it was garbled in the database: UTF-8 bytes read as Mac OS Roman. */
function garble(name: string): string {
    return new TextDecoder('macintosh').decode(Buffer.from(name, 'utf8'));
}

describe('sanitizeCountryName', () => {
    it('shows the garbling this repairs, so the cases below are the real thing', () => {
        expect(garble('São Tomé & Príncipe')).toBe('S√£o Tom√© & Pr√≠ncipe');
        expect(garble('Curaçao')).toBe('Cura√ßao');
    });

    it.each([
        ['São Tomé & Príncipe', 'Sao Tome & Principe'],
        ['Curaçao', 'Curacao'],
        ["Côte d'Ivoire", "Cote d'Ivoire"],
        ['Réunion', 'Reunion'],
        ['St. Barthélemy', 'St. Barthelemy'],
        ['Åland Islands', 'Aland Islands']
    ])('turns the garbled form of %s into %s', (name, expected) => {
        expect(sanitizeCountryName(garble(name))).toBe(expected);
    });

    it.each([
        ['São Tomé & Príncipe', 'Sao Tome & Principe'],
        ['Curaçao', 'Curacao'],
        ["Côte d'Ivoire", "Cote d'Ivoire"],
        ['Åland Islands', 'Aland Islands']
    ])('removes the accents from %s', (name, expected) => {
        expect(sanitizeCountryName(name)).toBe(expected);
    });

    it.each([
        'Sao Tome & Principe',
        'United States of America',
        'Bosnia',
        "Cote d'Ivoire",
        'Congo - Kinshasa',
        'Cocos (Keeling) Islands',
        'St. Kitts & Nevis',
        'Guinea-Bissau'
    ])('leaves the plain ASCII name %s as it is', (name) => {
        expect(sanitizeCountryName(name)).toBe(name);
    });

    it('leaves a name as it is when the bytes it would stand for are not valid text', () => {
        // "√" is the byte 0xC3, which must be followed by a continuation byte, and "c" is not one
        expect(sanitizeCountryName('Ab√c')).toBe('Ab√c');
    });

    it('leaves a name as it is when it has a character that is not Mac OS Roman', () => {
        expect(sanitizeCountryName('Ab\u4e2dc')).toBe('Ab\u4e2dc');
    });

    it('trims stray spaces', () => {
        expect(sanitizeCountryName('  Canada ')).toBe('Canada');
    });

    it('handles an empty name', () => {
        expect(sanitizeCountryName('')).toBe('');
    });
});
