// Custom Modules
import { assertNoHorizontalScroll, ScriptRunner } from '../../src/reflow';

/** A driver whose page answers the width script with `answer`. */
function driverAnswering(answer: unknown): ScriptRunner {
    return { executeScript: async () => answer };
}

describe('assertNoHorizontalScroll', () => {
    it('passes when the content is as wide as the window', async () => {
        await expect(
            assertNoHorizontalScroll(driverAnswering({ clientWidth: 320, scrollWidth: 320 }), 'login')
        ).resolves.toBeUndefined();
    });

    it('fails, naming both widths, when the content is wider', async () => {
        await expect(
            assertNoHorizontalScroll(driverAnswering({ clientWidth: 320, scrollWidth: 400 }), 'login')
        ).rejects.toThrow('login: the page scrolls sideways. The window is 320px wide and the content is 400px wide.');
    });

    it.each([
        ['nothing', undefined],
        ['a string', 'wide'],
        ['half an answer', { clientWidth: 320 }]
    ])('fails when the browser answers with %s', async (_name, answer) => {
        await expect(assertNoHorizontalScroll(driverAnswering(answer), 'login')).rejects.toThrow(
            "login: the browser did not report the page's width."
        );
    });
});
