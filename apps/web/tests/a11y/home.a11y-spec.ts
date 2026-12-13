// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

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
});
