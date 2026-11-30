// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { registerURL } from './support/constants';
import { recordedRequests, startBrowser, waitForButton, waitForText, waitForURL } from './support/browser';

describe('Registration (browser)', () => {
    let driver: WebDriver;

    const validPassword = 'Right-Password-1!';

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    /** Fills every field except the email, which a test either types or finds prefilled. */
    const fillDetails = async (password = validPassword, passwordConfirm = password) => {
        const firstNameInput = await driver.findElement(By.name('firstName'));

        await firstNameInput.sendKeys('Jane');
        await driver.findElement(By.name('lastName')).sendKeys('Doe');
        await driver.findElement(By.name('password')).sendKeys(password);
        await driver.findElement(By.name('passwordConfirm')).sendKeys(passwordConfirm);
    };

    /** The last registration the stub received for this email. */
    const lastRegistration = async (email: string) =>
        (await recordedRequests())
            .filter((request) => request.path === '/account/register' && request.body.email === email)
            .pop();

    const openRegister = async (query = '') => {
        await driver.get(`${registerURL}${query}`);
        await waitForText(driver, 'Join The Channel');
    };

    it('creates the account and sends the user to verify their email', async () => {
        await openRegister();
        await driver.findElement(By.name('email')).sendKeys('New.User@Example.com');
        await fillDetails();
        await (await waitForButton(driver, 'Submit')).click();

        await waitForURL(driver, '/verify/email?token=verify-token');

        expect(await lastRegistration('new.user@example.com')).toMatchObject({
            body: {
                email: 'new.user@example.com',
                firstName: 'Jane',
                lastName: 'Doe',
                password: validPassword,
                passwordConfirm: validPassword
            },
            method: 'POST'
        });
    });

    it('stops mismatched passwords before they reach the API', async () => {
        await openRegister();
        await driver.findElement(By.name('email')).sendKeys('mismatch@example.com');
        await fillDetails(validPassword, 'Other-Password-1!');
        await (await waitForButton(driver, 'Submit')).click();

        await waitForText(driver, 'Passwords do not match.');
        expect(await lastRegistration('mismatch@example.com')).toBeUndefined();
    });

    it('shows the API error when the email already has an account, and leaves the form usable', async () => {
        await openRegister();
        await driver.findElement(By.name('email')).sendKeys('taken@example.com');
        await fillDetails();
        await (await waitForButton(driver, 'Submit')).click();

        await waitForText(driver, 'User already exists.');
        expect(await driver.getCurrentUrl()).toBe(registerURL);
        expect(await (await waitForButton(driver, 'Submit')).isEnabled()).toBe(true);
    });

    it('locks the invited email and carries the invitation on to email verification', async () => {
        await openRegister('?invitationToken=inv-123&email=invited%40example.com');

        const emailInput = await driver.findElement(By.name('email'));

        await driver.wait(async () => (await emailInput.getAttribute('value')) === 'invited@example.com', 20 * 1000);
        expect(await emailInput.getAttribute('readonly')).not.toBeNull();

        await fillDetails();
        await (await waitForButton(driver, 'Submit')).click();

        await waitForURL(driver, '/verify/email?token=verify-token&invitationToken=inv-123');
        expect(await lastRegistration('invited@example.com')).toBeDefined();
    });
});
