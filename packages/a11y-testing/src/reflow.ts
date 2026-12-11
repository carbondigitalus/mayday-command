/** What the page is asked, in the browser: how wide the window is and how wide the content is. */
interface PageSizes {
    clientWidth: number;
    scrollWidth: number;
}

/** The part of a Selenium driver that runs a script in the page. */
export interface ScriptRunner {
    executeScript: (script: string) => Promise<unknown>;
}

/** Whether `value` is the answer the script gives. */
function isPageSizes(value: unknown): value is PageSizes {
    return (
        typeof value === 'object' &&
        value !== null &&
        'clientWidth' in value &&
        typeof value.clientWidth === 'number' &&
        'scrollWidth' in value &&
        typeof value.scrollWidth === 'number'
    );
}

/** Checks that the page fits its window, so nobody has to scroll sideways to read a line (WCAG 1.4.10, reflow). Set the
 * window to 320px wide first.
 * @throws Error when the content is wider than the window, naming both widths. */
export async function assertNoHorizontalScroll(driver: ScriptRunner, label: string): Promise<void> {
    const sizes = await driver.executeScript(
        'return { clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth };'
    );

    if (!isPageSizes(sizes)) {
        throw new Error(`${label}: the browser did not report the page's width.`);
    }

    if (sizes.scrollWidth > sizes.clientWidth) {
        throw new Error(
            `${label}: the page scrolls sideways. The window is ${sizes.clientWidth}px wide and the content is ${sizes.scrollWidth}px wide.`
        );
    }
}
