// NPM Modules
import type { IncompleteResult, NodeResult } from 'axe-core';

// Custom Modules
import { resolveContrast, settleContrast } from '../../src/resolve-contrast';
import { TextContrast, TextMeasurement } from '../../src/text-over-image';

/** An element axe could not read, found by this selector (or these, for a node inside a frame). */
function nodeAt(...target: string[]): NodeResult {
    return { all: [], any: [], html: '<p>', none: [], target };
}

/** Text that measured this ratio at 16px. */
function text(description: string, ratio: number): TextContrast {
    return { description, fontSize: 16, fontWeight: 400, ratio, required: 4.5 };
}

/** A measurement that found this readable text and this covered text. */
function measured(results: TextContrast[], covered: string[] = []): TextMeasurement {
    return { covered, results };
}

/** A rule axe could not decide, with these nodes. */
function incomplete(id: string, nodes: NodeResult[]): IncompleteResult {
    return { description: id, help: id, helpUrl: '', id, impact: 'serious', nodes, tags: [] };
}

describe('resolveContrast', () => {
    it('settles text that is readable, and reports nothing', async () => {
        const measure = jest.fn(async () => measured([text('p: fine', 6)]));
        const resolution = await resolveContrast([nodeAt('#a'), nodeAt('#b')], measure);

        expect(resolution).toEqual({ failures: [], unresolved: [] });
        expect(measure).toHaveBeenCalledWith('#a');
        expect(measure).toHaveBeenCalledWith('#b');
    });

    it('reports text that is too faint, once, with its selector', async () => {
        const resolution = await resolveContrast([nodeAt('#a'), nodeAt('#a')], async () =>
            measured([text('p: faint', 2)])
        );

        expect(resolution.failures).toEqual(['#a: p: faint is 2.00:1 and needs 4.5:1 (16px, weight 400)']);
        expect(resolution.unresolved).toEqual([]);
    });

    it('leaves an element unresolved when no text can be found in it', async () => {
        const empty = nodeAt('#empty');
        const resolution = await resolveContrast([empty], async () => measured([]));

        expect(resolution).toEqual({ failures: [], unresolved: [empty] });
    });

    it('settles an element whose text is all covered, since nobody can read it there', async () => {
        const resolution = await resolveContrast([nodeAt('#covered')], async () => measured([], ['p: hidden']));

        expect(resolution).toEqual({ failures: [], unresolved: [] });
    });

    it('leaves a node in a frame or shadow root unresolved without measuring it', async () => {
        const measure = jest.fn(async () => measured([text('p: fine', 6)]));
        const inFrame = nodeAt('iframe', '#inside');
        const resolution = await resolveContrast([inFrame], measure);

        expect(resolution.unresolved).toEqual([inFrame]);
        expect(measure).not.toHaveBeenCalled();
    });
});

describe('settleContrast', () => {
    const measure = async (selector: string) =>
        selector === '#faint' ? measured([text('p: faint', 2)]) : measured([text('p: fine', 6)]);

    it('returns the run as it was when axe left no color-contrast to decide', async () => {
        const results = { incomplete: [incomplete('aria-prohibited-attr', [nodeAt('#a')])], violations: [] };

        expect(await settleContrast(results, measure)).toEqual({ failures: [], results });
    });

    it('drops the color-contrast rule when every element settles, and keeps the other rules', async () => {
        const other = incomplete('aria-prohibited-attr', [nodeAt('#a')]);
        const settled = await settleContrast(
            { incomplete: [incomplete('color-contrast', [nodeAt('#fine')]), other], violations: [] },
            measure
        );

        expect(settled.results.incomplete).toEqual([other]);
        expect(settled.failures).toEqual([]);
    });

    it('keeps only the unresolved elements under the rule, and reports the faint text', async () => {
        const stuck = nodeAt('#stuck');
        const settled = await settleContrast(
            { incomplete: [incomplete('color-contrast', [nodeAt('#faint'), stuck])], violations: [] },
            async (selector) => (selector === '#stuck' ? measured([]) : measure(selector))
        );

        expect(settled.results.incomplete.map((rule) => rule.nodes)).toEqual([[stuck]]);
        expect(settled.failures).toHaveLength(1);
    });
});
