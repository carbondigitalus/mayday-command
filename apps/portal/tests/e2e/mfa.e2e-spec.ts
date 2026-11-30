// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { dashboardURL, loginURL, validMFACode } from './support/constants';
import { recordedRequests, startBrowser, submitLogin, waitForButton, waitForText } from './support/browser';

describe('Second-factor step (browser)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    beforeEach(async () => {
        await driver.get(loginURL);
        await submitLogin(driver, 'mfa@example.com');
        await waitForText(driver, 'Verify It');
    });

    it('asks for the code instead of signing in, and says where it was sent', async () => {
        await waitForText(driver, 'm***@example.com');

        expect(await driver.getCurrentUrl()).toBe(loginURL);
    });

    it('rejects a wrong code and stays on the code step', async () => {
        await driver.findElement(By.name('oneTimePasscode')).sendKeys('000000');
        await (await waitForButton(driver, 'Verify')).click();

        await waitForText(driver, 'Incorrect code. 4 attempts remaining.');
    });

    it('signs in with the right code, sending the challenge token with it', async () => {
        await driver.findElement(By.name('oneTimePasscode')).sendKeys(validMFACode);
        await (await waitForButton(driver, 'Verify')).click();

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);

        const verify = (await recordedRequests()).filter((request) => request.path === '/mfa/verify').pop();

        expect(verify?.body).toEqual({ mfaToken: 'token-1', oneTimePasscode: validMFACode });
    });

    it('holds the resend button during its cooldown', async () => {
        const resend = await waitForButton(driver, 'Resend Code (');

        expect(await resend.isEnabled()).toBe(false);
    });

    it('goes back to the password form', async () => {
        await (await waitForButton(driver, 'Back to Login')).click();

        await waitForText(driver, 'Patching You Through');
        expect(await driver.findElements(By.name('oneTimePasscode'))).toHaveLength(0);
    });
});
