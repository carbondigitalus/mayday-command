// Custom Modules
import {
    describeShortfalls,
    MeasuringDriver,
    measureTextContrast,
    unpackColor,
    worstRatio
} from '../../src/text-over-image';

const white = { blue: 255, green: 255, red: 255 };
const packedBlack = 0;
const packedWhite = 255 * 65536 + 255 * 256 + 255;
const packedGrey = 77 * 65536 + 77 * 256 + 77;

/** What a driver answers for one piece of text: its colour and size, where it is, and the colours behind it. */
interface FakeText {
    colors: unknown;
    color: string;
    fontSize: number;
    fontWeight: number;
}

/** A driver whose page holds these pieces of text, and a record of the scripts it was asked to run. */
function driverWith(texts: FakeText[], overrides: Partial<MeasuringDriver> = {}) {
    const scripts: string[] = [];
    let located = 0;
    let sampled = 0;
    const driver: MeasuringDriver = {
        executeAsyncScript: async (script) => {
            scripts.push(script);

            if (script.includes('scrollIntoView')) {
                located += 1;

                return [{ height: 10, left: 0, top: 0, width: 100 }];
            }

            sampled += 1;

            return texts[sampled - 1].colors;
        },
        executeScript: async (script) => {
            scripts.push(script);

            return script.includes('adoptedStyleSheets.filter')
                ? undefined
                : texts.map((text, index) => ({
                      color: text.color,
                      description: `p: text ${index}`,
                      fontSize: text.fontSize,
                      fontWeight: text.fontWeight,
                      index
                  }));
        },
        takeScreenshot: async () => 'png',
        ...overrides
    };

    return { driver, locatedCount: () => located, scripts };
}

describe('unpackColor', () => {
    it('turns one number back into its three channels', () => {
        expect(unpackColor(255 * 65536 + 204 * 256)).toEqual({ blue: 0, green: 204, red: 255 });
        expect(unpackColor(packedBlack)).toEqual({ blue: 0, green: 0, red: 0 });
    });
});

describe('worstRatio', () => {
    it('is the lowest ratio of any colour behind the text', () => {
        expect(worstRatio(white, [packedBlack, packedGrey, packedWhite])).toBe(1);
        expect(worstRatio(white, [packedBlack, packedGrey])).toBeCloseTo(8.45, 2);
    });

    it('fails when there is nothing behind the text to measure', () => {
        expect(() => worstRatio(white, [])).toThrow('There are no pixels behind the text to measure.');
    });
});

describe('describeShortfalls', () => {
    it('lists only the text below the ratio it needs, with its size', () => {
        const results = [
            { description: 'p: fine', fontSize: 16, fontWeight: 400, ratio: 5, required: 4.5 },
            { description: 'p: weak', fontSize: 14, fontWeight: 700, ratio: 1.38, required: 4.5 }
        ];

        expect(describeShortfalls('home', results)).toEqual([
            'home: p: weak is 1.38:1 and needs 4.5:1 (14px, weight 700)'
        ]);
    });
});

describe('measureTextContrast', () => {
    it('measures each piece of text against the colours behind it, and puts the page back', async () => {
        const { driver, locatedCount, scripts } = driverWith([
            { color: 'rgb(255, 255, 255)', colors: [packedGrey], fontSize: 16, fontWeight: 400 },
            { color: 'rgb(255, 204, 0)', colors: [packedGrey, packedWhite], fontSize: 48, fontWeight: 700 }
        ]);
        const { results } = await measureTextContrast(driver, '#hero');

        expect(results.map((result) => result.description)).toEqual(['p: text 0', 'p: text 1']);
        expect(results[0].ratio).toBeCloseTo(8.45, 2);
        expect(results[0].required).toBe(4.5);
        expect(results[1].ratio).toBeLessThan(2);
        expect(results[1].required).toBe(3);
        expect(locatedCount()).toBe(2);
        expect(scripts[scripts.length - 1]).toContain('adoptedStyleSheets.filter');
    });

    it('leaves out text that is covered, since nobody can read it there', async () => {
        const { driver, scripts } = driverWith([
            { color: '#fff', colors: [packedBlack], fontSize: 16, fontWeight: 400 },
            { color: '#fff', colors: [packedBlack], fontSize: 16, fontWeight: 400 }
        ]);
        let located = 0;
        const covering: MeasuringDriver = {
            ...driver,
            executeAsyncScript: async (script, ...args) => {
                if (script.includes('scrollIntoView')) {
                    located += 1;

                    return located === 1 ? [] : [{ height: 10, left: 0, top: 0, width: 100 }];
                }

                return driver.executeAsyncScript(script, ...args);
            }
        };
        const { covered, results } = await measureTextContrast(covering, '#hero');

        expect(results.map((result) => result.description)).toEqual(['p: text 1']);
        expect(covered).toEqual(['p: text 0']);
        expect(scripts.length).toBeGreaterThan(0);
    });

    it('fails when nothing matches the selector', async () => {
        const { driver } = driverWith([], { executeScript: async () => null });

        await expect(measureTextContrast(driver, '#missing')).rejects.toThrow(
            'Nothing on the page matches "#missing".'
        );
    });

    it('fails when the page does not report its text in a form it can read', async () => {
        const { driver } = driverWith([], { executeScript: async () => 'odd' });

        await expect(measureTextContrast(driver, '#hero')).rejects.toThrow(
            'The browser did not report the text inside "#hero".'
        );
    });

    it('fails, and still puts the page back, when it cannot say where the text is', async () => {
        const restored: string[] = [];
        const { driver } = driverWith([{ color: '#fff', colors: [], fontSize: 16, fontWeight: 400 }], {
            executeAsyncScript: async () => 'nowhere',
            executeScript: async (script) => {
                if (script.includes('adoptedStyleSheets.filter')) {
                    restored.push(script);

                    return undefined;
                }

                return [{ color: '#fff', description: 'p: text', fontSize: 16, fontWeight: 400, index: 0 }];
            }
        });

        await expect(measureTextContrast(driver, '#hero')).rejects.toThrow(
            'p: text: the browser did not report where the text is.'
        );
        expect(restored).toHaveLength(1);
    });

    it.each([
        ['nothing', []],
        ['an odd answer', 'odd']
    ])('fails when the screenshot gives %s behind the text', async (_name, colors) => {
        const { driver } = driverWith([{ color: '#fff', colors, fontSize: 16, fontWeight: 400 }]);

        await expect(measureTextContrast(driver, '#hero')).rejects.toThrow(
            'p: text 0: no pixels could be read behind the text.'
        );
    });
});
