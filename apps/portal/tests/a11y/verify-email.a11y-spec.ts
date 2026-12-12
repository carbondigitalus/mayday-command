// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { pressButton, type, waitForText } from './support/page-helpers';

describe('Verify email (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('A12. the verify email page has no violations', async () => {
        await scanPage(driver, {
            label: 'verify email',
            path: '/verify/email?token=verify-token',
            ready: By.name('oneTimePasscode')
        });
    });

    it('A13. the verify email page with a wrong code has no violations', async () => {
        await openPage(driver, { path: '/verify/email?token=verify-token', ready: By.name('oneTimePasscode') });
        await type(driver, 'oneTimePasscode', '000000');
        await pressButton(driver, 'Verify');
        await waitForText(driver, 'Incorrect code. 4 attempts remaining.');

        await scan(driver, { label: 'verify email, wrong code' });
    });
});
