// NPM Modules
import { By, Key, until, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { seedAdmin, testPassword } from './support/api';
import { dashboardURL, forgotPasswordURL, mailPort, portalURL } from './support/constants';
import { lapseTwoFactor, resetDatabase } from './support/database';
import { signIn, signOut } from './support/session';
import { linksOf, Mailbox, oneTimePasscodeOf, startMailbox } from '../../../api/tests/integration/support/mailbox';
import { clickButton, startBrowser, waitForText, waitForURL } from '../e2e/support/browser';

describe('Signing in against the real API (browser)', () => {
    let driver: WebDriver;
    let mailbox: Mailbox;

    const email = 'admin@example.com';

    beforeAll(async () => {
        mailbox = await startMailbox(mailPort);
    });

    /** Every test starts on an installed portal with one verified admin, in a browser with no session. */
    beforeEach(async () => {
        await resetDatabase();
        await seedAdmin(mailbox, email);
        driver = await startBrowser();
    });

    afterEach(async () => {
        await driver?.quit();
    });

    afterAll(async () => {
        await mailbox?.close();
    });

    /** Waits for the six-digit code field. */
    const codeInput = () => driver.wait(until.elementLocated(By.name('oneTimePasscode')), 20 * 1000);

    it('P2. asks for the emailed code once 2FA has lapsed, signs in with it, and signs out', async () => {
        await lapseTwoFactor(email);
        await signIn(driver, email, testPassword);

        await waitForText(driver, 'Verify It');

        const code = oneTimePasscodeOf(await mailbox.waitFor({ subject: /sign-in code/, timeoutMS: 30000, to: email }));

        await (await codeInput()).sendKeys(code === '000000' ? '111111' : '000000');
        await clickButton(driver, 'Verify');
        await waitForText(driver, 'Incorrect code. 4 attempts remaining.');

        await (await codeInput()).sendKeys(Key.END, ...Array<string>(6).fill(Key.BACK_SPACE), code);
        await clickButton(driver, 'Verify');

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);

        await signOut(driver);
        await driver.get(dashboardURL);
        await waitForURL(driver, '/login');
    });

    it('P3. gives the same message for each wrong password, then locks the account', async () => {
        for (let attempt = 1; attempt <= 4; attempt += 1) {
            await signIn(driver, email, 'Wrong-Password-1!');
            await waitForText(driver, 'Email or password incorrect.');
        }

        await signIn(driver, email, 'Wrong-Password-1!');
        await waitForText(driver, 'Too many incorrect passwords. Please try again in 15 minutes.');

        await signIn(driver, email, testPassword);
        await waitForText(driver, 'Too many incorrect passwords.');
        expect(await driver.getCurrentUrl()).toBe(`${portalURL}/login`);
    });

    it('P4. resets the password from the emailed link, after which only the new one works', async () => {
        const newPassword = 'New-Password-12!';

        await driver.get(forgotPasswordURL);
        await waitForText(driver, 'Forgot Password');
        await (await driver.wait(until.elementLocated(By.name('email')), 20 * 1000)).sendKeys(email);
        await clickButton(driver, 'Submit');
        await waitForText(driver, 'Check Your Email');

        const message = await mailbox.waitFor({ subject: /^Reset your/, timeoutMS: 30000, to: email });
        const link = linksOf(message).find((href) => href.includes('/password/reset?token='));

        expect(link?.startsWith(portalURL)).toBe(true);

        await driver.get(link as string);
        await waitForText(driver, 'Recalibrating');
        await (await driver.wait(until.elementLocated(By.name('password')), 20 * 1000)).sendKeys(newPassword);
        await driver.findElement(By.name('passwordConfirm')).sendKeys(newPassword);
        await clickButton(driver, 'Submit');

        await waitForText(driver, 'Password Updated');
        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);

        await signOut(driver);
        await signIn(driver, email, testPassword);
        await waitForText(driver, 'Email or password incorrect.');

        await signIn(driver, email, newPassword);
        await waitForText(driver, 'Account Email:');
    });
});
