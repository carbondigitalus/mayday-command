// NPM Modules
import AxeBuilder from '@axe-core/webdriverjs';
import { WebDriver } from 'selenium-webdriver';

// Custom Modules
import { inspectWrappers, settleKnownWrappers } from './known-wrappers';
import { assertAccessible } from './report';
import { settleContrast } from './resolve-contrast';
import { standardTags } from './tags';
import { measureTextContrast } from './text-over-image';

/** What a scan is told about the page it looks at. */
export interface ScanOptions {
    /** Names the page and state in a failure, such as `login, empty submit`. */
    label: string;
}

/** Runs axe on the page the browser has open, against {@link standardTags}. The Next.js development overlay is left
 * out, since it is not part of the app. Text whose contrast axe can't decide, because of a photo, a gradient or a
 * layer over it, is measured from the pixels really drawn behind it. HeroUI's known copy of a name or an ID onto a
 * wrapper `div` is settled too, first, because measuring scrolls the page and that closes an open menu. Only what still can't be settled is printed for a person to review.
 * @throws Error listing every violation, and every piece of text that is too faint to read. */
export async function scan(driver: WebDriver, { label }: ScanOptions): Promise<void> {
    const found = await new AxeBuilder(driver).withTags(standardTags).exclude('nextjs-portal').analyze();
    const wrappersSettled = await settleKnownWrappers(found, (selector, html) =>
        inspectWrappers(driver, selector, html)
    );
    const { failures, results } = await settleContrast(wrappersSettled, (selector) =>
        measureTextContrast(driver, selector)
    );
    const review = assertAccessible(label, results);

    if (failures.length > 0) {
        throw new Error(`${label}: text is hard to read in ${failures.length} place(s):\n${failures.join('\n')}`);
    }

    if (review) {
        console.warn(review);
    }
}
