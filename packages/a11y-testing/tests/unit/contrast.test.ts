// Custom Modules
import { contrastRatio, isLargeText, parseColor, requiredRatio } from '../../src/contrast';

const white = parseColor('#ffffff');
const black = parseColor('#000000');

describe('contrastRatio', () => {
    it.each([
        ['#000000', '#ffffff', 21],
        ['#ffffff', '#ffffff', 1],
        ['#a1a1aa', '#ffffff', 2.56],
        ['#6e6e76', '#ffffff', 5.05],
        ['#6e6e76', '#f4f4f5', 4.6],
        ['#ffcc00', '#000000', 13.89]
    ])('puts %s on %s at %s:1', (foreground, background, expected) => {
        expect(contrastRatio(parseColor(foreground), parseColor(background))).toBeCloseTo(expected, 2);
    });

    it('gives the hero worst cases: white and yellow text over a white photo under a 70% black layer', () => {
        const worstBackground = { blue: 76.5, green: 76.5, red: 76.5 };

        expect(contrastRatio(white, worstBackground)).toBeCloseTo(8.52, 2);
        expect(contrastRatio(parseColor('#ffcc00'), worstBackground)).toBeCloseTo(5.64, 2);
    });

    it('is the same whichever colour is lighter', () => {
        expect(contrastRatio(white, black)).toBe(contrastRatio(black, white));
    });

    it('lays a see-through text colour over the background first', () => {
        const half = contrastRatio({ alpha: 0.5, blue: 0, green: 0, red: 0 }, white);

        expect(half).toBeCloseTo(contrastRatio({ blue: 127.5, green: 127.5, red: 127.5 }, white), 5);
        expect(half).toBeLessThan(21);
    });
});

describe('parseColor', () => {
    it('reads six digit and three digit hex', () => {
        expect(parseColor('#FFCC00')).toEqual({ blue: 0, green: 204, red: 255 });
        expect(parseColor('#fc0')).toEqual({ blue: 0, green: 204, red: 255 });
    });

    it('reads rgb() and rgba(), as a browser reports them', () => {
        expect(parseColor('rgb(17, 24, 28)')).toEqual({ blue: 28, green: 24, red: 17 });
        expect(parseColor('rgba(0, 0, 0, 0.7)')).toEqual({ alpha: 0.7, blue: 0, green: 0, red: 0 });
        expect(parseColor('rgb(0 0 0 / 50%)')).toEqual({ alpha: 0.5, blue: 0, green: 0, red: 0 });
    });

    it('rejects anything else, naming it', () => {
        expect(() => parseColor('teal')).toThrow('"teal" is not a colour this can read');
        expect(() => parseColor('#12345')).toThrow('is not a colour');
    });
});

describe('isLargeText and requiredRatio', () => {
    it.each([
        [24, 400, true],
        [23.9, 400, false],
        [18.66, 700, true],
        [18.65, 700, false],
        [18.66, 600, false],
        [14, 700, false],
        [16, 400, false]
    ])('treats %spx at weight %s as large: %s', (size, weight, large) => {
        expect(isLargeText(size, weight)).toBe(large);
        expect(requiredRatio(size, weight)).toBe(large ? 3 : 4.5);
    });
});
