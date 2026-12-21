// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { pressButton, waitUntilSettled } from './support/page-helpers';

describe('Register (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('A5. the register page has no violations', async () => {
        await scanPage(driver, { label: 'register', path: '/register', ready: By.name('firstName') });
    });

    it('A6. the register page with field errors has no violations', async () => {
        await openPage(driver, { path: '/register', ready: By.name('firstName') });
        await pressButton(driver, 'Submit');
        await waitUntilSettled(driver);

        await scan(driver, { label: 'register, empty submit' });
    });

    it('A7. the register page for an invitation has no violations', async () => {
        await scanPage(driver, {
            label: 'register, from an invitation',
            path: '/register?invitationToken=valid-invitation&email=invited%40example.com',
            ready: By.name('firstName')
        });
    });
});
