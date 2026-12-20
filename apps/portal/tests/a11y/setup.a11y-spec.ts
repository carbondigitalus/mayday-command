// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { freshAppURL } from './support/constants';
import { scanPage } from './support/scan-page';

describe('First-run setup (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    /** The register page is on the fresh-install portal: the shared one has seen an admin and sends it to login. */
    it('A16. the setup register page has no violations', async () => {
        await scanPage(driver, {
            label: 'setup register',
            origin: freshAppURL,
            path: '/setup/register',
            ready: By.name('firstName')
        });
    });

    it('A17. the setup verify page has no violations', async () => {
        await scanPage(driver, {
            label: 'setup verify',
            path: '/setup/verify?token=verify-token',
            ready: By.name('oneTimePasscode')
        });
    });
});
