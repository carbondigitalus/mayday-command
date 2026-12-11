// NPM Modules
import type { IncompleteResult, NodeResult, Result } from 'axe-core';

// Custom Modules
import { assertAccessible } from '../../src/report';

/** A node axe found, with the parts the report reads. */
function node(html: string, target: string[], failureSummary?: string): NodeResult {
    return { all: [], any: [], failureSummary, html, none: [], target };
}

/** A rule axe reports, with the parts the report reads. */
function rule(id: string, nodes: NodeResult[], impact: Result['impact'] = 'serious'): Result {
    return {
        description: `${id} description`,
        help: `${id} help`,
        helpUrl: `https://dequeuniversity.com/rules/axe/${id}`,
        id,
        impact,
        nodes,
        tags: ['wcag2aa', 'wcag143']
    };
}

/** A rule axe could not decide. */
function undecided(id: string, nodes: NodeResult[]): IncompleteResult {
    return rule(id, nodes, 'serious');
}

/** The text of the error `work` throws, so a test can read the whole report. */
function failureOf(work: () => unknown): string {
    try {
        work();
    } catch (error) {
        return error instanceof Error ? error.message : String(error);
    }

    throw new Error('Expected the report to throw, and it did not.');
}

describe('assertAccessible', () => {
    it('names the page, each rule and every node of every violation', () => {
        const message = failureOf(() =>
            assertAccessible('login, empty submit', {
                incomplete: [],
                violations: [
                    rule(
                        'color-contrast',
                        [
                            node(
                                '<p class="hint">Hint</p>',
                                ['form', '.hint'],
                                'Fix any of the following:\n  Low contrast'
                            ),
                            node('<a href="/x">Link</a>', ['footer > a'])
                        ],
                        'serious'
                    ),
                    rule('image-alt', [node('<img src="/logo.png">', ['img'])], 'critical')
                ]
            })
        );

        expect(message).toContain('login, empty submit: accessibility violations (2)');
        expect(message).toContain('1. color-contrast (serious): color-contrast help');
        expect(message).toContain('2. image-alt (critical): image-alt help');
        expect(message).toContain('tags: wcag2aa, wcag143');
        expect(message).toContain('read: https://dequeuniversity.com/rules/axe/color-contrast');
        expect(message).toContain('selector: form > .hint');
        expect(message).toContain('html: <p class="hint">Hint</p>');
        expect(message).toContain('Low contrast');
        expect(message).toContain('selector: footer > a');
        expect(message).toContain('html: <img src="/logo.png">');
    });

    it('shortens a very long piece of HTML', () => {
        const message = failureOf(() =>
            assertAccessible('home', {
                incomplete: [],
                violations: [rule('region', [node(`<div>${'x'.repeat(500)}</div>`, ['div'])])]
            })
        );

        expect(message).toContain('…');
        expect(message).not.toContain('x'.repeat(400));
    });

    it('says when axe gave no impact', () => {
        const message = failureOf(() =>
            assertAccessible('home', {
                incomplete: [],
                violations: [rule('region', [node('<div></div>', ['div'])], null)]
            })
        );

        expect(message).toContain('region (no impact given)');
    });

    it('passes and returns what a person should review when axe could not decide', () => {
        const review = assertAccessible('home', {
            incomplete: [undecided('color-contrast', [node('<h1>Mayday</h1>', ['h1'])])],
            violations: []
        });

        expect(review).toContain('home: axe could not decide these, so a person should look (1)');
        expect(review).toContain('color-contrast');
        expect(review).toContain('selector: h1');
    });

    it('fails on a violation even when there is also something to review', () => {
        expect(() =>
            assertAccessible('home', {
                incomplete: [undecided('color-contrast', [node('<h1></h1>', ['h1'])])],
                violations: [rule('image-alt', [node('<img>', ['img'])])]
            })
        ).toThrow('home: accessibility violations (1)');
    });

    it('passes with nothing to say when the page is clean', () => {
        expect(assertAccessible('home', { incomplete: [], violations: [] })).toBe('');
    });
});
