// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { scanPage } from './support/scan-page';
import { setAdminExists } from './support/page-helpers';

describe('First-run setup (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    /** Every other spec expects an installed portal, so the stub is put back once this one is done. */
    afterAll(async () => {
        await setAdminExists(true);
        await driver.quit();
    });

    it('A16. the setup register page has no violations', async () => {
        await setAdminExists(false);

        await scanPage(driver, { label: 'setup register', path: '/setup/register', ready: By.name('firstName') });
    });

    it('A17. the setup verify page has no violations', async () => {
        await setAdminExists(true);

        await scanPage(driver, {
            label: 'setup verify',
            path: '/setup/verify?token=verify-token',
            ready: By.name('oneTimePasscode')
        });
    });
});
