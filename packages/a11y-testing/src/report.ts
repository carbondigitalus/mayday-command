// NPM Modules
import type { IncompleteResult, NodeResult, Result } from 'axe-core';

/** The part of an axe run that the report reads. */
export interface ScanResults {
    /** Rules axe couldn't decide, such as the contrast of text over a photo. They need a person to look. */
    incomplete: IncompleteResult[];
    /** Rules the page broke. */
    violations: Result[];
}

/** The longest piece of a node's HTML the report prints. */
const maxHTMLLength = 300;

/** The CSS selector of a node, as a path through any frames and shadow roots. */
function describeTarget(target: NodeResult['target']): string {
    return target.flat().join(' > ');
}

/** One affected node: where it is, what it looks like, and what to change. */
function describeNode(node: NodeResult): string {
    const html = node.html.length > maxHTMLLength ? `${node.html.slice(0, maxHTMLLength)}…` : node.html;
    const summary = node.failureSummary?.split('\n').join('\n         ') ?? '';

    return [`    - selector: ${describeTarget(node.target)}`, `      html: ${html}`, summary && `      fix: ${summary}`]
        .filter(Boolean)
        .join('\n');
}

/** One rule: its ID, how bad it is, what it asks for, where to read more, and every node it found. */
function describeRule(result: Result, index: number): string {
    return [
        `  ${index + 1}. ${result.id} (${result.impact ?? 'no impact given'}): ${result.help}`,
        `     tags: ${result.tags.join(', ')}`,
        `     read: ${result.helpUrl}`,
        ...result.nodes.map(describeNode)
    ].join('\n');
}

/** A numbered list of the rules, under a heading that says how many there are. */
function describeRules(heading: string, results: Result[]): string {
    return [`${heading} (${results.length})`, ...results.map((result, index) => describeRule(result, index))].join(
        '\n'
    );
}

/** Checks the result of one axe run on a page or state.
 * @returns The `incomplete` rules as text for a person to review, or an empty string when there are none.
 * @throws Error listing every violation, with the page or state's `label` first. */
export function assertAccessible(label: string, results: ScanResults): string {
    if (results.violations.length) {
        throw new Error(describeRules(`${label}: accessibility violations`, results.violations));
    }

    return results.incomplete.length
        ? describeRules(`${label}: axe could not decide these, so a person should look`, results.incomplete)
        : '';
}
