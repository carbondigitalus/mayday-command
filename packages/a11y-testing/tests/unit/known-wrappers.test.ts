// NPM Modules
import type { IncompleteResult, NodeResult } from 'axe-core';

// Custom Modules
import { ElementFacts, inspectWrappers, settleKnownWrappers, WrapperFacts } from '../../src/known-wrappers';

/** An element with nothing special about it. */
function element(overrides: Partial<ElementFacts> = {}): ElementFacts {
    return {
        ariaLabel: null,
        ariaLabelledBy: null,
        expanded: false,
        id: '',
        role: null,
        slot: null,
        tag: 'div',
        ...overrides
    };
}

/** A wrapper with this inside it and sharing its ID with these. */
function wrapper(overrides: Partial<ElementFacts>, inside: ElementFacts[] = [], sameID: WrapperFacts['sameID'] = []) {
    return { ...element(overrides), inside, sameID };
}

/** A tabs wrapper: a role-less `div` named "Sections" around the tab list with the same name. */
const namedTabs = wrapper({ ariaLabel: 'Sections', slot: 'base' }, [
    element({ ariaLabel: 'Sections', role: 'tablist' })
]);

/** A select's wrapper and the list box it holds. */
const labelledList = wrapper({ ariaLabelledBy: 'label-1', slot: 'listbox' }, [
    element({ ariaLabelledBy: 'label-1', role: 'listbox', tag: 'ul' })
]);

/** A select's wrapper and list box sharing one ID. */
const repeatedID = wrapper(
    { id: 'list-1', slot: 'listbox' },
    [],
    [
        { ...element({ id: 'list-1', slot: 'listbox' }), containsOther: true },
        { ...element({ id: 'list-1', role: 'listbox', tag: 'ul' }), containsOther: false }
    ]
);

/** A node axe could not decide, found by this selector. */
function nodeAt(...target: string[]): NodeResult {
    return { all: [], any: [], html: '<div id="flagged">', none: [], target };
}

/** A rule axe could not decide, with these nodes. */
function rule(id: string, nodes: NodeResult[]): IncompleteResult {
    return { description: id, help: id, helpUrl: '', id, impact: 'serious', nodes, tags: [] };
}

/** An inspect function that answers each selector from this table, and nothing for the rest. */
function pageWith(table: Record<string, WrapperFacts[]>) {
    return async (selector: string) => table[selector] ?? [];
}

describe('settleKnownWrappers', () => {
    it.each([
        ['a tabs wrapper named like the tab list inside it', 'aria-prohibited-attr', namedTabs],
        [
            'an accordion wrapper holding its button',
            'aria-prohibited-attr',
            wrapper({ ariaLabel: 'People', slot: 'base' }, [element({ expanded: true, tag: 'button' })])
        ],
        ['a select wrapper labelled like the list box inside it', 'aria-prohibited-attr', labelledList],
        ['a select list ID repeated on its wrapper', 'duplicate-id-aria', repeatedID]
    ])('settles %s', async (_name, id, facts) => {
        const settled = await settleKnownWrappers(
            { incomplete: [rule(id, [nodeAt('#flagged')])], violations: [] },
            pageWith({ '#flagged': [facts] })
        );

        expect(settled.incomplete).toEqual([]);
    });

    it.each([
        [
            'a name with no real element of the same name inside',
            wrapper({ ariaLabel: 'Sections', slot: 'base' }, [element({ ariaLabel: 'Other', role: 'tablist' })])
        ],
        [
            'a name on a wrapper with a role',
            wrapper({ ariaLabel: 'Sections', role: 'group', slot: 'base' }, [
                element({ ariaLabel: 'Sections', role: 'tablist' })
            ])
        ],
        [
            'a name on an element that is not a div',
            wrapper({ ariaLabel: 'Sections', slot: 'base', tag: 'span' }, [
                element({ ariaLabel: 'Sections', role: 'tablist' })
            ])
        ],
        [
            'a name on a div that is not a HeroUI wrapper',
            wrapper({ ariaLabel: 'Sections' }, [element({ ariaLabel: 'Sections', role: 'tablist' })])
        ],
        [
            'a real element with a role HeroUI does not copy a name for',
            wrapper({ ariaLabel: 'Sections', slot: 'base' }, [element({ ariaLabel: 'Sections', role: 'img' })])
        ],
        [
            'a list wrapper labelled differently from its list box',
            wrapper({ ariaLabelledBy: 'a', slot: 'listbox' }, [
                element({ ariaLabelledBy: 'b', role: 'listbox', tag: 'ul' })
            ])
        ]
    ])('keeps %s', async (_name, facts) => {
        const flagged = rule('aria-prohibited-attr', [nodeAt('#flagged')]);
        const settled = await settleKnownWrappers(
            { incomplete: [flagged], violations: [] },
            pageWith({ '#flagged': [facts] })
        );

        expect(settled.incomplete).toEqual([flagged]);
    });

    it.each([
        [
            'three elements sharing the ID',
            [...repeatedID.sameID, { ...element({ id: 'list-1' }), containsOther: false }]
        ],
        [
            'two elements where neither is a list box',
            [
                { ...element({ id: 'list-1' }), containsOther: true },
                { ...element({ id: 'list-1' }), containsOther: false }
            ]
        ],
        [
            'two elements that do not hold one another',
            [
                { ...element({ id: 'list-1' }), containsOther: false },
                { ...element({ id: 'list-1', role: 'listbox', tag: 'ul' }), containsOther: false }
            ]
        ]
    ])('keeps a repeated ID on %s', async (_name, sameID) => {
        const flagged = rule('duplicate-id-aria', [nodeAt('#flagged')]);
        const settled = await settleKnownWrappers(
            { incomplete: [flagged], violations: [] },
            pageWith({ '#flagged': [wrapper({ id: 'list-1', slot: 'listbox' }, [], sameID)] })
        );

        expect(settled.incomplete).toEqual([flagged]);
    });

    it('keeps an element when the selector also matches one that is not the known copy', async () => {
        const flagged = rule('aria-prohibited-attr', [nodeAt('.shared')]);
        const settled = await settleKnownWrappers(
            { incomplete: [flagged], violations: [] },
            pageWith({ '.shared': [namedTabs, wrapper({ ariaLabel: 'Stray', slot: 'base' })] })
        );

        expect(settled.incomplete).toEqual([flagged]);
    });

    it('asks about the element by the selector and the HTML axe reported', async () => {
        const inspect = jest.fn(pageWith({ '#flagged': [namedTabs] }));

        await settleKnownWrappers(
            { incomplete: [rule('aria-prohibited-attr', [nodeAt('#flagged')])], violations: [] },
            inspect
        );

        expect(inspect).toHaveBeenCalledWith('#flagged', '<div id="flagged">');
    });

    it('keeps an element nothing matches, and one in a frame, without looking it up', async () => {
        const inspect = jest.fn(pageWith({}));
        const nodes = [nodeAt('#gone'), nodeAt('iframe', '#inside')];
        const settled = await settleKnownWrappers(
            { incomplete: [rule('aria-prohibited-attr', nodes)], violations: [] },
            inspect
        );

        expect(settled.incomplete[0].nodes).toEqual(nodes);
        expect(inspect).toHaveBeenCalledTimes(1);
    });

    it('keeps only the elements that are not settled under the rule, and every other rule and violation', async () => {
        const stray = nodeAt('#stray');
        const other = rule('color-contrast', [nodeAt('#c')]);
        const violation = { description: '', help: '', helpUrl: '', id: 'image-alt', nodes: [], tags: [] };
        const settled = await settleKnownWrappers(
            {
                incomplete: [rule('aria-prohibited-attr', [nodeAt('#tabs'), stray]), other],
                violations: [violation]
            },
            pageWith({ '#stray': [wrapper({ ariaLabel: 'Stray', slot: 'base' })], '#tabs': [namedTabs] })
        );

        expect(settled.incomplete.map((item) => item.id)).toEqual(['aria-prohibited-attr', 'color-contrast']);
        expect(settled.incomplete[0].nodes).toEqual([stray]);
        expect(settled.incomplete[1]).toBe(other);
        expect(settled.violations).toEqual([violation]);
    });
});

describe('inspectWrappers', () => {
    it('answers what the page reports', async () => {
        const scripts: unknown[][] = [];
        const driver = {
            executeScript: async (...args: unknown[]) => {
                scripts.push(args.slice(1));

                return [namedTabs];
            }
        };

        expect(await inspectWrappers(driver, '#tabs', '<div>')).toEqual([namedTabs]);
        expect(scripts).toEqual([['#tabs', '<div>']]);
    });

    it.each([
        ['nothing', undefined],
        ['a string', 'tabs'],
        ['elements missing their facts', [{ id: 'x' }]],
        ['elements whose inside is not a list', [{ ...element(), inside: 'none', sameID: [] }]],
        ['elements whose sameID entries lack containsOther', [{ ...element(), inside: [], sameID: [element()] }]]
    ])('fails when the browser answers with %s', async (_name, answer) => {
        await expect(inspectWrappers({ executeScript: async () => answer }, '#tabs', '<div>')).rejects.toThrow(
            'The browser did not report what is at "#tabs".'
        );
    });
});
