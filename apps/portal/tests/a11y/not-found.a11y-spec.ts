// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { scanPage } from './support/scan-page';

describe('Not found (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('A18. an unknown address has no violations', async () => {
        await scanPage(driver, { label: 'not found', path: '/no-such-page', ready: By.css('body') });
    });
});
