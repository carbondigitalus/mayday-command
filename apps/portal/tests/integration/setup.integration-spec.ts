// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { adminAccountsURL, dashboardURL, mailPort, setupRegisterURL } from './support/constants';
import { resetDatabase } from './support/database';
import { Mailbox, oneTimePasscodeOf, startMailbox } from '../../../api/tests/integration/support/mailbox';
import { clickButton, startBrowser, waitForText, waitForURL } from '../e2e/support/browser';

/** Runs first, set in `support/sequencer.cjs`: the portal remembers once it has seen an admin, and this spec needs one
 * that hasn't, as the run starts on an empty database. */
describe('First-run setup against the real API (browser)', () => {
    let driver: WebDriver;
    let mailbox: Mailbox;

    const email = 'admin@example.com';
    const password = 'Right-Password-1!';

    beforeAll(async () => {
        mailbox = await startMailbox(mailPort);
        await resetDatabase();
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver?.quit();
        await mailbox?.close();
    });

    it('P1. sets up the first admin from an empty database, verifies the emailed code and closes setup', async () => {
        await driver.get(dashboardURL);

        await waitForURL(driver, '/setup/register');
        await waitForText(driver, 'Establishing Command');

        await driver.findElement(By.name('firstName')).sendKeys('Jane');
        await driver.findElement(By.name('lastName')).sendKeys('Doe');
        await driver.findElement(By.name('email')).sendKeys(email);
        await driver.findElement(By.name('password')).sendKeys(password);
        await driver.findElement(By.name('passwordConfirm')).sendKeys(password);
        await clickButton(driver, 'Submit');

        await waitForURL(driver, '/setup/verify?token=');

        const verification = await mailbox.waitFor({ subject: /Verify your email/, timeoutMS: 30000, to: email });

        await waitForText(driver, 'Verify');
        await driver.findElement(By.name('oneTimePasscode')).sendKeys(oneTimePasscodeOf(verification));
        await clickButton(driver, 'Verify');

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);

        await driver.get(adminAccountsURL);
        await waitForText(driver, email);

        await driver.get(setupRegisterURL);
        await driver.wait(async () => !(await driver.getCurrentUrl()).includes('/setup'), 20 * 1000);
    });
});
