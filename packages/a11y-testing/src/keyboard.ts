// NPM Modules
import { Key, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { hasFocusIndicator } from './focus';

/** One element the keyboard reached. */
export interface TabStop {
    /** What the element is, for a failure message: its tag, role, name and address. */
    description: string;
    /** Whether the element is drawn differently while it has focus. */
    hasFocusIndicator: boolean;
}

/** Where pressing Tab goes, from the top of the page. */
export interface TabWalk {
    /** Whether Tab came back to where it started, or left the page, within the limit. A page that traps focus never
     * does. */
    completedCycle: boolean;
    /** Every element reached, in order. */
    stops: TabStop[];
    /** Elements a visitor can see and that should take focus, but Tab never reached. */
    unreachable: string[];
}

/** What the page tells us about the focused element. */
interface FocusedElement {
    boxShadow: string;
    description: string;
    index: number;
    isPageBody: boolean;
    outlineStyle: string;
    outlineWidth: string;
}

/** What the page tells us about an element that should take focus. */
interface Tabbable {
    description: string;
    index: number;
}

/** Browser code shared by the scripts below. `describe` names an element and `indexOf` gives it a number that stays
 * the same for the life of the page. */
const helpers = `
    const indexOf = (node) => Array.prototype.indexOf.call(document.getElementsByTagName('*'), node);
    const describe = (node) => {
        const name = (node.getAttribute('aria-label') || node.textContent || node.getAttribute('title') || '')
            .replace(/\\s+/g, ' ')
            .trim()
            .slice(0, 50);
        const role = node.getAttribute('role');
        const address = node.getAttribute('href') || node.getAttribute('id');

        return node.tagName.toLowerCase() + (role ? '[role=' + role + ']' : '') + (name ? ' "' + name + '"' : '') +
            (address ? ' (' + address + ')' : '');
    };
`;

/** Whether `value` is the answer {@link focusedScript} gives. */
function isFocusedElement(value: unknown): value is FocusedElement {
    return (
        typeof value === 'object' &&
        value !== null &&
        'description' in value &&
        typeof value.description === 'string' &&
        'index' in value &&
        typeof value.index === 'number' &&
        'isPageBody' in value &&
        typeof value.isPageBody === 'boolean' &&
        'outlineStyle' in value &&
        typeof value.outlineStyle === 'string' &&
        'outlineWidth' in value &&
        typeof value.outlineWidth === 'string' &&
        'boxShadow' in value &&
        typeof value.boxShadow === 'string'
    );
}

/** Whether `value` is the answer {@link tabbableScript} gives. */
function isTabbableList(value: unknown): value is Tabbable[] {
    return (
        Array.isArray(value) &&
        value.every(
            (item) =>
                typeof item === 'object' &&
                item !== null &&
                typeof item.description === 'string' &&
                typeof item.index === 'number'
        )
    );
}

/** Describes the element that has focus. */
const focusedScript = `${helpers}
    const element = document.activeElement;
    const style = getComputedStyle(element);

    return {
        boxShadow: style.boxShadow,
        description: describe(element),
        index: indexOf(element),
        isPageBody: element === document.body || element === document.documentElement,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth
    };
`;

/** Lists the visible elements that Tab should reach. */
const tabbableScript = `${helpers}
    const selector = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]';

    return Array.from(document.querySelectorAll(selector))
        .filter((element) => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length > 0 &&
            getComputedStyle(element).visibility !== 'hidden')
        .map((element) => ({ description: describe(element), index: indexOf(element) }));
`;

/** Reads what the page says about the element that has focus.
 * @throws Error when the browser doesn't answer as expected. */
async function readFocused(driver: WebDriver): Promise<FocusedElement> {
    const focused: unknown = await driver.executeScript(focusedScript);

    if (!isFocusedElement(focused)) {
        throw new Error('The browser did not describe the focused element.');
    }

    return focused;
}

/** Presses a key with the page in focus, as a person at a keyboard would. */
export async function pressKey(driver: WebDriver, key: string): Promise<void> {
    await driver.actions({ async: true }).sendKeys(key).perform();
}

/** Names the element that has focus, such as `button "Open menu"`. */
export async function describeFocused(driver: WebDriver): Promise<string> {
    return (await readFocused(driver)).description;
}

/** Presses Tab from the top of the page until focus comes back to an element it has already been on, or leaves the
 * page, and reports everything it reached. Open the page fresh first, so nothing has focus.
 * @param limit The most presses to make before giving up on a cycle. */
export async function walkTabOrder(driver: WebDriver, limit = 150): Promise<TabWalk> {
    const stops: TabStop[] = [];
    const visited = new Set<number>();
    let completedCycle = false;

    for (let press = 0; press < limit && !completedCycle; press += 1) {
        await pressKey(driver, Key.TAB);

        const focused = await readFocused(driver);

        if (focused.isPageBody || visited.has(focused.index)) {
            completedCycle = true;
        } else {
            visited.add(focused.index);
            stops.push({ description: focused.description, hasFocusIndicator: hasFocusIndicator(focused) });
        }
    }

    const tabbable: unknown = await driver.executeScript(tabbableScript);

    if (!isTabbableList(tabbable)) {
        throw new Error('The browser did not list the elements that take focus.');
    }

    return {
        completedCycle,
        stops,
        unreachable: tabbable.filter(({ index }) => !visited.has(index)).map(({ description }) => description)
    };
}
