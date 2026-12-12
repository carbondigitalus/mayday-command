// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { scanPage } from './support/scan-page';

describe('Dashboard and organizations (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('B1. the dashboard has no violations', async () => {
        await scanPage(driver, {
            label: 'dashboard',
            path: '/',
            ready: By.xpath('//*[contains(., "Account Email:")]')
        });
    });

    it('B2. the dashboard with the onboarding modal has no violations', async () => {
        await scanPage(driver, {
            account: { hasOrganization: false },
            label: 'dashboard, onboarding modal',
            path: '/',
            ready: By.css('[role="dialog"]')
        });
    });

    it('B3. the organization list has no violations', async () => {
        await scanPage(driver, {
            label: 'organization list',
            path: '/organization',
            ready: By.xpath('//h1[normalize-space(.)="Organizations"]')
        });
    });
});
