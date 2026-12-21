// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { pressButton, type, waitForText, waitUntilSettled } from './support/page-helpers';

describe('Login (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('A1. the login page has no violations', async () => {
        await scanPage(driver, { label: 'login', path: '/login', ready: By.css('form') });
    });

    it('A2. the login page with field errors has no violations', async () => {
        await openPage(driver, { path: '/login', ready: By.css('form') });
        await pressButton(driver, 'Submit');
        await waitUntilSettled(driver);

        await scan(driver, { label: 'login, empty submit' });
    });

    it('A3. the login page with a wrong password has no violations', async () => {
        await openPage(driver, { path: '/login', ready: By.css('form') });
        await type(driver, 'email', 'john.wick@example.com');
        await type(driver, 'password', 'Wrong-Password-1!');
        await pressButton(driver, 'Submit');
        await waitForText(driver, 'Email or password incorrect.');

        await scan(driver, { label: 'login, wrong password' });
    });

    it('A4. the second-factor step has no violations', async () => {
        await openPage(driver, { path: '/login', ready: By.css('form') });
        await type(driver, 'email', 'mfa@example.com');
        await type(driver, 'password', 'Right-Password-1!');
        await pressButton(driver, 'Submit');
        await waitForText(driver, 'm***@example.com');

        await scan(driver, { label: 'login, second-factor step' });
    });
});
