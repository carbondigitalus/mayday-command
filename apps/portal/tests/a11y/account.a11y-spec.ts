// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { scanPage } from './support/scan-page';

describe('Account (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('B17. the account profile has no violations', async () => {
        await scanPage(driver, { label: 'account profile', path: '/account', ready: By.name('firstName') });
    });

    it('B18. the account settings have no violations', async () => {
        await scanPage(driver, {
            label: 'account settings',
            path: '/account/settings',
            ready: By.css('main h1, main h2, main h3')
        });
    });

    it('B19. the account notifications have no violations', async () => {
        await scanPage(driver, {
            label: 'account notifications',
            path: '/account/notifications',
            ready: By.css('main h1, main h2, main h3')
        });
    });

    it('B20. the account security page has no violations', async () => {
        await scanPage(driver, {
            label: 'account security',
            path: '/account/security',
            ready: By.css('main h1, main h2, main h3')
        });
    });

    it('B21. the account invitations with one pending have no violations', async () => {
        await scanPage(driver, {
            account: { hasPendingInvitations: true },
            label: 'account invitations',
            path: '/account/invites',
            ready: By.xpath('//*[contains(., "invited@example.com") or contains(., "Example Organization")]')
        });
    });
});
