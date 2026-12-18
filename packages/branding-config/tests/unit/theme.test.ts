// Core Modules
import { readFileSync } from 'fs';
import { join } from 'path';

// Custom Modules
import { colors } from '../../src/colors';
import { fonts, fontRoles } from '../../src/fonts';

/** Reads `theme.css` and returns each CSS variable it declares with its value, with comments left out. */
function readThemeVariables(): Record<string, string> {
    const css = readFileSync(join(__dirname, '..', '..', 'theme.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const variables: Record<string, string> = {};

    for (const [, name, value] of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
        variables[name] = value.trim();
    }

    return variables;
}

describe('theme.css', () => {
    const variables = readThemeVariables();

    it('carries safetyYellow from colors.ts', () => {
        expect(variables['--color-safetyYellow']).toBe(colors.safetyYellow);
    });

    it('carries safetyYellowLight from colors.ts', () => {
        expect(variables['--color-safetyYellowLight']).toBe(colors.safetyYellowLight);
    });

    it.each(Object.entries(fonts))('declares the variable for %s', (_, font) => {
        expect(variables[font.variable]).toBeDefined();
    });

    it.each(Object.entries(fontRoles))('points --font-%s at the font playing that role', (role, font) => {
        expect(variables[`--font-${role}`]).toBe(`var(${font.variable})`);
    });

    it('declares nothing else', () => {
        const expected = [
            '--color-safetyYellow',
            '--color-safetyYellowLight',
            ...Object.values(fonts).map((font) => font.variable),
            ...Object.keys(fontRoles).map((role) => `--font-${role}`)
        ];

        expect(Object.keys(variables).sort()).toEqual(expected.sort());
    });
});
