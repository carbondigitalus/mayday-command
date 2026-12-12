// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { scanPage } from './support/scan-page';

describe('Invitation (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('A14. the invitation page has no violations', async () => {
        await scanPage(driver, {
            label: 'accept invitation',
            path: '/invitation/accept?token=valid-invitation',
            ready: By.xpath('//button[normalize-space(.)="Accept"]')
        });
    });

    it('A15. the invitation page for an invalid link has no violations', async () => {
        await scanPage(driver, {
            label: 'accept invitation, invalid link',
            path: '/invitation/accept?token=expired-invitation',
            ready: By.css('[role="alert"]')
        });
    });
});
