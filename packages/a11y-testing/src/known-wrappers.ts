// NPM Modules
import type { IncompleteResult } from 'axe-core';

// Custom Modules
import { ScanResults } from './report';
import { plainSelector } from './resolve-contrast';

/** What the page says about one element, as far as the checks here need. */
export interface ElementFacts {
    ariaLabel: string | null;
    ariaLabelledBy: string | null;
    /** Whether it has an `aria-expanded` attribute, which an accordion's button does. */
    expanded: boolean;
    id: string;
    role: string | null;
    /** Its `data-slot`, which HeroUI sets on the parts of its components. */
    slot: string | null;
    tag: string;
}

/** An element axe flagged, with what is inside it and what else on the page has its ID. */
export interface WrapperFacts extends ElementFacts {
    /** Everything inside it that has a role or an `aria-expanded` attribute. */
    inside: ElementFacts[];
    /** Every element on the page with its ID, including itself, and whether each holds another one of them. */
    sameID: Array<ElementFacts & { containsOther: boolean }>;
}

/** The part of a Selenium driver this needs: run a script in the page. */
export interface ScriptDriver {
    executeScript: (script: string, ...args: unknown[]) => Promise<unknown>;
}

/** The roles HeroUI gives the real element inside a wrapper it also copies the name onto. */
const namedRoles = ['listbox', 'menu', 'tablist'];

/** Answers what the page says about each element a selector matches. A selector often matches more than one element,
 * so when some of them start with exactly the HTML axe reported, only those are answered. Axe shortens long attribute
 * values with "...", and then there is no exact start to match, so every match is answered. */
const inspectScript = `
    const facts = (element) => ({
        ariaLabel: element.getAttribute('aria-label'),
        ariaLabelledBy: element.getAttribute('aria-labelledby'),
        expanded: element.hasAttribute('aria-expanded'),
        id: element.id,
        role: element.getAttribute('role'),
        slot: element.getAttribute('data-slot'),
        tag: element.tagName.toLowerCase()
    });

    const opening = (element) => element.outerHTML.slice(0, element.outerHTML.indexOf('>') + 1);
    const matches = Array.from(document.querySelectorAll(arguments[0]));
    const exact = matches.filter((element) => opening(element) === arguments[1]);

    return (exact.length > 0 ? exact : matches).map((element) => {
        const sameID = element.id ? Array.from(document.querySelectorAll('[id="' + element.id + '"]')) : [];

        return {
            ...facts(element),
            inside: Array.from(element.querySelectorAll('[role], [aria-expanded]')).map(facts),
            sameID: sameID.map((other) => ({
                ...facts(other),
                containsOther: sameID.some((third) => third !== other && other.contains(third))
            }))
        };
    });
`;

/** Whether the value has the facts of one element. */
function isElementFacts(value: unknown): value is ElementFacts {
    return (
        typeof value === 'object' &&
        value !== null &&
        'ariaLabel' in value &&
        (value.ariaLabel === null || typeof value.ariaLabel === 'string') &&
        'ariaLabelledBy' in value &&
        (value.ariaLabelledBy === null || typeof value.ariaLabelledBy === 'string') &&
        'expanded' in value &&
        typeof value.expanded === 'boolean' &&
        'id' in value &&
        typeof value.id === 'string' &&
        'role' in value &&
        (value.role === null || typeof value.role === 'string') &&
        'slot' in value &&
        (value.slot === null || typeof value.slot === 'string') &&
        'tag' in value &&
        typeof value.tag === 'string'
    );
}

/** Whether the value is the list of facts the inspect script answers with. */
function isWrapperFactsList(value: unknown): value is WrapperFacts[] {
    return (
        Array.isArray(value) &&
        value.every(
            (wrapper) =>
                isElementFacts(wrapper) &&
                'inside' in wrapper &&
                Array.isArray(wrapper.inside) &&
                wrapper.inside.every(isElementFacts) &&
                'sameID' in wrapper &&
                Array.isArray(wrapper.sameID) &&
                wrapper.sameID.every(
                    (same) => isElementFacts(same) && 'containsOther' in same && typeof same.containsOther === 'boolean'
                )
        )
    );
}

/** Looks up the elements a selector matches in the page, narrowed to the ones that start with `html` when any do.
 * @throws Error when the browser answers in a form this can't read. */
export async function inspectWrappers(driver: ScriptDriver, selector: string, html: string): Promise<WrapperFacts[]> {
    const facts = await driver.executeScript(inspectScript, selector, html);

    if (!isWrapperFactsList(facts)) {
        throw new Error(`The browser did not report what is at "${selector}".`);
    }

    return facts;
}

/** HeroUI's `Tabs`, `Menu`, `Listbox` and `Accordion` copy the `aria-label` they are given onto a `div` with no
 * role around the real element, which axe reports as `aria-prohibited-attr`. This is that `div`, when the real
 * element inside it (a tab list, menu or list box with the same name, or an accordion's button, which is named by its
 * text) is there. */
function isNamedWrapper(wrapper: WrapperFacts): boolean {
    return (
        wrapper.tag === 'div' &&
        wrapper.role === null &&
        wrapper.slot === 'base' &&
        wrapper.ariaLabel !== null &&
        wrapper.inside.some(
            (inner) =>
                (inner.role !== null && namedRoles.includes(inner.role) && inner.ariaLabel === wrapper.ariaLabel) ||
                (inner.tag === 'button' && inner.expanded)
        )
    );
}

/** The same copy for a `Select`'s list: an `aria-labelledby` on the `div` with no role around the list box, when the
 * list box inside it has the same one. */
function isLabelledWrapper(wrapper: WrapperFacts): boolean {
    return (
        wrapper.tag === 'div' &&
        wrapper.role === null &&
        wrapper.slot === 'listbox' &&
        wrapper.ariaLabelledBy !== null &&
        wrapper.inside.some((inner) => inner.role === 'listbox' && inner.ariaLabelledBy === wrapper.ariaLabelledBy)
    );
}

/** The same copy of a `Select` list's `id`: that `div` with no role and the `ul` with the role `listbox` inside it
 * are the only two elements on the page with it. Axe reports it as `duplicate-id-aria`. */
function isRepeatedListID(wrapper: WrapperFacts): boolean {
    const roleless = wrapper.sameID.filter((same) => same.role === null && same.tag === 'div' && same.containsOther);
    const lists = wrapper.sameID.filter((same) => same.role === 'listbox' && same.tag === 'ul');

    return wrapper.sameID.length === 2 && roleless.length === 1 && lists.length === 1;
}

/** For each rule, the check that an element axe flagged is HeroUI's known copy and nothing else. */
const knownPatterns: Record<string, (wrapper: WrapperFacts) => boolean> = {
    'aria-prohibited-attr': (wrapper) => isNamedWrapper(wrapper) || isLabelledWrapper(wrapper),
    'duplicate-id-aria': isRepeatedListID
};

/** Settles the elements axe called "incomplete" that are HeroUI's known copy of a name or an ID onto a wrapper
 * `div`, and takes them out of the run. An element is settled only when every element found for it is that known
 * copy, with the real element in place. Any other element in these rules, and every other rule, stays.
 * @param inspect Answers what the page says about the elements a selector and the HTML axe reported point to. */
export async function settleKnownWrappers(
    results: ScanResults,
    inspect: (selector: string, html: string) => Promise<WrapperFacts[]>
): Promise<ScanResults> {
    const incomplete: IncompleteResult[] = [];

    for (const rule of results.incomplete) {
        const isKnown = knownPatterns[rule.id];

        if (!isKnown) {
            incomplete.push(rule);
            continue;
        }

        const nodes = [];

        for (const node of rule.nodes) {
            const selector = plainSelector(node);
            const matches = selector ? await inspect(selector, node.html) : [];

            if (matches.length === 0 || !matches.every(isKnown)) {
                nodes.push(node);
            }
        }

        if (nodes.length > 0) {
            incomplete.push({ ...rule, nodes });
        }
    }

    return { ...results, incomplete };
}
