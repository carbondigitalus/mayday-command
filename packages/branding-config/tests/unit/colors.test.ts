// NPM Modules
import { contrastRatio, parseColor } from '@mayday-command/a11y-testing';

// Custom Modules
import { colors, heroUILightColors } from '../../src/colors';

/** The ratio WCAG 1.4.3 requires of normal-size text. */
const normalTextRatio = 4.5;

describe('colors', () => {
    it.each(Object.entries(colors))('writes %s as a six-digit hex value', (_, value) => {
        expect(value).toMatch(/^#[0-9a-f]{6}$/);
    });

    it('keeps the two yellows apart', () => {
        expect(colors.safetyYellowLight).not.toBe(colors.safetyYellow);
    });
});

describe('text and background pairs the portal uses', () => {
    it.each([
        ['black', 'safetyYellow', colors.black, colors.safetyYellow],
        ['black', 'safetyYellowLight', colors.black, colors.safetyYellowLight],
        ['black', 'white', colors.black, colors.white],
        ['safetyYellow', 'black', colors.safetyYellow, colors.black],
        ['white', 'black', colors.white, colors.black]
    ])('%s text on %s reaches 4.5:1', (_text, _background, text, background) => {
        expect(contrastRatio(parseColor(text), parseColor(background))).toBeGreaterThanOrEqual(normalTextRatio);
    });
});

describe('heroUILightColors', () => {
    it.each([
        ['danger 500', heroUILightColors.danger[500]],
        ['danger DEFAULT', heroUILightColors.danger.DEFAULT],
        ['default 400', heroUILightColors.default[400]],
        ['default 500', heroUILightColors.default[500]],
        ['foreground 400', heroUILightColors.foreground[400]],
        ['foreground 500', heroUILightColors.foreground[500]]
    ])('%s reaches 4.5:1 on white', (_name, value) => {
        expect(contrastRatio(parseColor(value), parseColor(colors.white))).toBeGreaterThanOrEqual(normalTextRatio);
    });

    it('keeps danger DEFAULT the same as danger 500', () => {
        expect(heroUILightColors.danger.DEFAULT).toBe(heroUILightColors.danger[500]);
    });
});
