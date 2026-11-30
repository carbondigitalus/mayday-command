// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { dashboardURL, resetPasswordURL } from './support/constants';
import { recordedRequests, startBrowser, waitForButton, waitForText } from './support/browser';

describe('Reset password (browser)', () => {
    let driver: WebDriver;

    const newPassword = 'New-Password-12!';

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    /** The last reset the stub received for this token. */
    const lastReset = async (token: string) =>
        (await recordedRequests())
            .filter((request) => request.path === '/account/password-reset' && request.body.token === token)
            .pop();

    /** Opens the page the way the password reset email's link does, with the token in `?token=`. */
    const openReset = async (token: string) => {
        await driver.get(`${resetPasswordURL}?token=${token}`);
        await waitForText(driver, 'Recalibrating');
    };

    const submitPasswords = async (password: string, passwordConfirm = password) => {
        await driver.findElement(By.name('password')).sendKeys(password);
        await driver.findElement(By.name('passwordConfirm')).sendKeys(passwordConfirm);
        await (await waitForButton(driver, 'Submit')).click();
    };

    it('sets the new password and lands the signed-in user on the dashboard', async () => {
        await openReset('reset-token');
        await submitPasswords(newPassword);

        await waitForText(driver, 'Password Updated');
        expect(await lastReset('reset-token')).toMatchObject({
            body: { password: newPassword, passwordConfirm: newPassword, token: 'reset-token' },
            method: 'PATCH'
        });

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);
    });

    it('shows the API error for a link that is no longer valid', async () => {
        await openReset('stale-token');
        await submitPasswords(newPassword);

        await waitForText(driver, 'This reset link is no longer valid. Try forgot password again.');
        expect(await driver.getCurrentUrl()).toBe(`${resetPasswordURL}?token=stale-token`);
    });

    it('stops mismatched passwords before they reach the API', async () => {
        await openReset('mismatch-token');
        await submitPasswords(newPassword, 'Other-Password-12!');

        await waitForText(driver, 'Passwords do not match.');
        expect(await lastReset('mismatch-token')).toBeUndefined();
    });

    it('explains a link with no token instead of showing the form', async () => {
        await driver.get(resetPasswordURL);

        await waitForText(driver, 'This reset link is missing its token.');
        expect(await driver.findElements(By.name('password'))).toHaveLength(0);
    });
});
