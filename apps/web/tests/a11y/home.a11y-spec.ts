// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { describeShortfalls, measureTextContrast, scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { siteURL } from './support/constants';

describe('Home page accessibility (browser, production build)', () => {
    let driver: WebDriver;

    afterEach(async () => {
        await driver?.quit();
    });

    /** Opens the home page in a window of this size and waits until it has drawn its heading. */
    const openHome = async (width: number, height: number) => {
        driver = await startBrowser({ height, width });
        await driver.get(siteURL);
        await driver.wait(until.elementLocated(By.css('h1')), 20 * 1000);
    };

    it('W1. has no violations on a desktop', async () => {
        await openHome(1280, 900);
        await scan(driver, { label: 'home, desktop 1280x900' });
    });

    it('W2. has no violations on a tablet', async () => {
        await openHome(768, 1024);
        await scan(driver, { label: 'home, tablet 768x1024' });
    });

    it('W3. has no violations on a phone', async () => {
        await openHome(375, 812);
        await scan(driver, { label: 'home, phone 375x812' });
    });

    /** The parts of the home page with text over a photo, which axe can't read the background of. */
    const photoSections = ['#hero', '#how-it-works', '#self-hosting'];

    /** Measures all the text in each photo section against the pixels drawn behind it, and fails for each piece of
     * text that is too faint for its size. */
    const expectReadableOverPhotos = async () => {
        const shortfalls: string[] = [];

        for (const selector of photoSections) {
            const { results } = await measureTextContrast(driver, selector);

            expect(results.length).toBeGreaterThan(0);
            shortfalls.push(...describeShortfalls(selector, results));
        }

        expect(shortfalls).toEqual([]);
    };

    it('W17. the text over photos is readable on a desktop', async () => {
        await openHome(1280, 900);
        await expectReadableOverPhotos();
    });

    it('W18. the text over photos is readable on a tablet', async () => {
        await openHome(768, 1024);
        await expectReadableOverPhotos();
    });

    it('W19. the text over photos is readable on a phone', async () => {
        await openHome(375, 812);
        await expectReadableOverPhotos();
    });
});
