// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { dashboardURL, loginURL } from './support/constants';
import { startBrowser, submitLogin, waitForButton, waitForText } from './support/browser';

describe('Login (browser)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    beforeEach(async () => {
        await driver.get(loginURL);
    });

    it('sends a signed-in user to the dashboard', async () => {
        await submitLogin(driver, 'john.wick@example.com');

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);
    });

    it('shows a wrong password and leaves the form usable', async () => {
        await submitLogin(driver, 'john.wick@example.com', 'Wrong-Password-1!');

        await waitForText(driver, 'Email or password incorrect.');
        expect(await (await waitForButton(driver, 'Submit')).isEnabled()).toBe(true);
    });

    it('holds the form with a countdown during an account lockout, then frees it', async () => {
        await submitLogin(driver, 'locked@example.com');

        await waitForText(driver, 'Too many incorrect passwords.');

        const held = await waitForButton(driver, 'Try again in');
        expect(await held.isEnabled()).toBe(false);

        // the stub's lockout lasts four seconds
        await driver.wait(
            async () => (await driver.findElements(By.xpath('//button[normalize-space(.)="Submit"]'))).length > 0,
            15000
        );
        expect(await (await waitForButton(driver, 'Submit')).isEnabled()).toBe(true);
    });

    it("puts the throttler's raw message into plain words, with the wait the API sent", async () => {
        await submitLogin(driver, 'throttled@example.com');

        await waitForText(driver, 'Too many attempts. Please try again in 14 minutes.');
    });
});
