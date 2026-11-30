// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { loginURL, validEmailCode, verifyEmailURL } from './support/constants';
import { recordedRequests, startBrowser, waitForButton, waitForText, waitForURL } from './support/browser';

describe('Email verification (browser)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    /** The last code confirmation the stub received. */
    const lastConfirmation = async () =>
        (await recordedRequests()).filter((request) => request.path === '/verification/email/confirm').pop();

    /** Opens the page the way the verification email's link does, with the token in `?token=`. */
    const openVerifyEmail = async (token: string, query = '') => {
        await driver.get(`${verifyEmailURL}?token=${token}${query}`);
        await waitForText(driver, 'Verify Your Email');
    };

    const submitCode = async (code: string) => {
        await driver.findElement(By.name('oneTimePasscode')).sendKeys(code);
        await (await waitForButton(driver, 'Verify')).click();
    };

    it('confirms the code and sends the user to login', async () => {
        await openVerifyEmail('verify-token');
        await submitCode(validEmailCode);

        await waitForText(driver, 'Email Verified');
        expect((await lastConfirmation())?.body).toEqual({
            emailVerificationToken: 'verify-token',
            oneTimePasscode: validEmailCode
        });

        await waitForURL(driver, '/login');
        expect(await driver.getCurrentUrl()).toBe(loginURL);
    });

    it('shows a wrong code and stays on the page', async () => {
        await openVerifyEmail('verify-token');
        await submitCode('000000');

        await waitForText(driver, 'Incorrect code. 4 attempts remaining.');
        expect(await driver.getCurrentUrl()).toBe(`${verifyEmailURL}?token=verify-token`);
    });

    it('sends a new code, holds the resend button, and confirms with the new token', async () => {
        await openVerifyEmail('verify-token');
        await (await waitForButton(driver, 'Resend Code')).click();

        await waitForText(driver, 'A new code is on its way.');
        expect(await (await waitForButton(driver, 'Resend Code (')).isEnabled()).toBe(false);

        await submitCode(validEmailCode);

        await waitForText(driver, 'Email Verified');
        expect((await lastConfirmation())?.body).toEqual({
            emailVerificationToken: 'verify-token-2',
            oneTimePasscode: validEmailCode
        });
    });

    it('resumes the countdown when the resend wait is still running', async () => {
        await openVerifyEmail('cooldown-token');
        await (await waitForButton(driver, 'Resend Code')).click();

        await waitForText(driver, 'Please wait 42 seconds before requesting another code.');
        expect(await (await waitForButton(driver, 'Resend Code (4')).isEnabled()).toBe(false);
    });

    it('carries an invitation on to login', async () => {
        await openVerifyEmail('verify-token', '&invitationToken=inv-123');
        await submitCode(validEmailCode);

        await waitForURL(driver, '/login?invitationToken=inv-123');
        expect(await driver.getCurrentUrl()).toBe(`${loginURL}?invitationToken=inv-123`);
    });
});
