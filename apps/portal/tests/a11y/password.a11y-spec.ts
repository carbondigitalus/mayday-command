// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { pressButton, type, validPassword, waitForText } from './support/page-helpers';

describe('Password (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('A8. the forgot password page has no violations', async () => {
        await scanPage(driver, { label: 'forgot password', path: '/password/forgot', ready: By.name('email') });
    });

    it('A9. the forgot password page after sending has no violations', async () => {
        await openPage(driver, { path: '/password/forgot', ready: By.name('email') });
        await type(driver, 'email', 'john.wick@example.com');
        await pressButton(driver, 'Submit');
        await waitForText(driver, 'If an account exists for that email, please check your inbox for instructions.');

        await scan(driver, { label: 'forgot password, after sending' });
    });

    it('A10. the reset password page has no violations', async () => {
        await scanPage(driver, {
            label: 'reset password',
            path: '/password/reset?token=reset-token',
            ready: By.name('password')
        });
    });

    it('A11. the reset password page with a refused link has no violations', async () => {
        await openPage(driver, { path: '/password/reset?token=stale-token', ready: By.name('password') });
        await type(driver, 'password', validPassword);
        await type(driver, 'passwordConfirm', validPassword);
        await pressButton(driver, 'Submit');
        await waitForText(driver, 'This reset link is no longer valid. Try forgot password again.');

        await scan(driver, { label: 'reset password, refused link' });
    });
});
