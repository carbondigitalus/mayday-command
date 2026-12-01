// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { dashboardURL, loginURL, setupRegisterURL, validEmailCode } from './support/constants';
import {
    recordedRequests,
    setAdminExists,
    startBrowser,
    waitForButton,
    waitForText,
    waitForURL
} from './support/browser';

describe('First-run setup (browser)', () => {
    let driver: WebDriver;

    const validPassword = 'Right-Password-1!';

    beforeAll(async () => {
        driver = await startBrowser();
    });

    /** Every other spec expects an installed portal, so the stub is put back once this one is done. */
    afterAll(async () => {
        await setAdminExists(true);
        await driver.quit();
    });

    /** Each test starts from a fresh install with no admin. */
    beforeEach(async () => {
        await setAdminExists(false);
    });

    /** Fills every field, with `email` as the admin's email. */
    const fillSetup = async (email: string) => {
        await driver.findElement(By.name('firstName')).sendKeys('Jane');
        await driver.findElement(By.name('lastName')).sendKeys('Doe');
        await driver.findElement(By.name('email')).sendKeys(email);
        await driver.findElement(By.name('password')).sendKeys(validPassword);
        await driver.findElement(By.name('passwordConfirm')).sendKeys(validPassword);
    };

    /** The last admin setup the stub received for this email. */
    const lastSetup = async (email: string) =>
        (await recordedRequests())
            .filter((request) => request.path === '/account/setup-admin' && request.body.email === email)
            .pop();

    const openSetup = async () => {
        await driver.get(setupRegisterURL);
        await waitForText(driver, 'Establishing Command');
    };

    it('sends any page to setup while the install has no admin', async () => {
        await driver.get(loginURL);

        await waitForURL(driver, '/setup/register');
        await waitForText(driver, 'Establishing Command');
    });

    it('creates the admin, verifies the email, and lands on the dashboard signed in', async () => {
        await openSetup();
        await fillSetup('Admin@Example.com');
        await (await waitForButton(driver, 'Submit')).click();

        await waitForURL(driver, '/setup/verify?token=verify-token');
        expect(await lastSetup('admin@example.com')).toMatchObject({
            body: {
                email: 'admin@example.com',
                firstName: 'Jane',
                lastName: 'Doe',
                password: validPassword,
                passwordConfirm: validPassword
            },
            method: 'POST'
        });

        await driver.findElement(By.name('oneTimePasscode')).sendKeys(validEmailCode);
        await (await waitForButton(driver, 'Verify')).click();

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);
    });

    it('shows the API error when the email is already used, and leaves the form usable', async () => {
        await openSetup();
        await fillSetup('taken@example.com');
        await (await waitForButton(driver, 'Submit')).click();

        await waitForText(driver, 'An account already uses this email address.');
        expect(await driver.getCurrentUrl()).toBe(setupRegisterURL);
        expect(await (await waitForButton(driver, 'Submit')).isEnabled()).toBe(true);
    });

    it('points to login when another admin finished setup first', async () => {
        await openSetup();
        await fillSetup('second@example.com');
        await setAdminExists(true);
        await (await waitForButton(driver, 'Submit')).click();

        await waitForText(driver, 'Setup Complete');
        await waitForText(driver, 'This install already has an admin.');
        await driver.findElement(By.linkText('Login')).click();

        await waitForURL(driver, '/login');
    });

    it('sends setup to login once the admin exists', async () => {
        await setAdminExists(true);

        await driver.get(setupRegisterURL);

        await waitForURL(driver, '/login');
        expect(await driver.getCurrentUrl()).toBe(loginURL);
    });
});
