// NPM Modules
import AxeBuilder from '@axe-core/webdriverjs';
import { WebDriver } from 'selenium-webdriver';

// Custom Modules
import { assertAccessible } from './report';
import { standardTags } from './tags';

/** What a scan is told about the page it looks at. */
export interface ScanOptions {
    /** Names the page and state in a failure, such as `login, empty submit`. */
    label: string;
}

/** Runs axe on the page the browser has open, against {@link standardTags}. The Next.js development overlay is left
 * out, since it is not part of the app. Anything axe can't decide is printed for a person to review.
 * @throws Error listing every violation. */
export async function scan(driver: WebDriver, { label }: ScanOptions): Promise<void> {
    const results = await new AxeBuilder(driver).withTags(standardTags).exclude('nextjs-portal').analyze();
    const review = assertAccessible(label, results);

    if (review) {
        console.warn(review);
    }
}
