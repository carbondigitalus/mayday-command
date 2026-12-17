// NPM Modules
import type { NodeResult } from 'axe-core';

// Custom Modules
import { ScanResults } from './report';
import { describeShortfalls, TextMeasurement } from './text-over-image';

/** What happened to the elements axe could not read the contrast of. */
export interface ContrastResolution {
    /** One line for each piece of text measured below the ratio it needs. */
    failures: string[];
    /** The elements that could not be measured, so a person still has to look. */
    unresolved: NodeResult[];
}

/** The CSS selector axe gave for a node, when it is one plain selector. Nodes in a frame or a shadow root have a
 * list of selectors, which can't be looked up with one query. */
export function plainSelector(node: NodeResult): string | null {
    const [first] = node.target;

    return node.target.length === 1 && typeof first === 'string' ? first : null;
}

/** Settles the elements axe called "incomplete" for color-contrast, because it couldn't read their background. Each
 * element's text is measured against the pixels really drawn behind it. Text that is readable is settled and
 * dropped, and so is text covered by something else, such as an open menu, which nobody can read there. Text that is
 * too faint is reported as a failure. An element with no text that can be found, or in a frame, stays unresolved.
 * @param measure Measures the text inside the first element a selector matches. */
export async function resolveContrast(
    nodes: NodeResult[],
    measure: (selector: string) => Promise<TextMeasurement>
): Promise<ContrastResolution> {
    const failures: string[] = [];
    const unresolved: NodeResult[] = [];

    for (const node of nodes) {
        const selector = plainSelector(node);
        const measurement = selector ? await measure(selector) : null;

        if (!selector || !measurement || (measurement.results.length === 0 && measurement.covered.length === 0)) {
            unresolved.push(node);
        } else {
            failures.push(...describeShortfalls(selector, measurement.results));
        }
    }

    return { failures: [...new Set(failures)], unresolved };
}

/** Settles the `color-contrast` part of an axe run with {@link resolveContrast}.
 * @returns The run with the settled elements taken out of `incomplete` (the whole rule goes when none are left), and
 * a line for each piece of text that is too faint. Violations and every other rule are returned as they were. */
export async function settleContrast(
    results: ScanResults,
    measure: (selector: string) => Promise<TextMeasurement>
): Promise<{ failures: string[]; results: ScanResults }> {
    const contrast = results.incomplete.find((rule) => rule.id === 'color-contrast');

    if (!contrast) {
        return { failures: [], results };
    }

    const { failures, unresolved } = await resolveContrast(contrast.nodes, measure);

    return {
        failures,
        results: {
            ...results,
            incomplete: results.incomplete.flatMap((rule) => {
                if (rule !== contrast) {
                    return [rule];
                }

                return unresolved.length > 0 ? [{ ...rule, nodes: unresolved }] : [];
            })
        }
    };
}
