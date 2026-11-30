// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { forgotPasswordURL } from './support/constants';
import { recordedRequests, startBrowser, waitForButton, waitForText } from './support/browser';

describe('Forgot password (browser)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    beforeEach(async () => {
        await driver.get(forgotPasswordURL);
        await waitForText(driver, 'Reestablishing Contact');
    });

    const requestReset = async (email: string) => {
        await driver.findElement(By.name('email')).sendKeys(email);
        await (await waitForButton(driver, 'Submit')).click();
    };

    it("sends the email lowercased and shows the API's confirmation", async () => {
        await requestReset('Forgot.User@Example.com');

        await waitForText(driver, 'If an account exists for that email, please check your inbox for instructions.');

        const request = (await recordedRequests()).filter((entry) => entry.path === '/account/password-forgot').pop();

        expect(request?.body).toEqual({ email: 'forgot.user@example.com' });
        expect(await driver.getCurrentUrl()).toBe(forgotPasswordURL);
    });

    it('puts an IP throttle into plain words', async () => {
        await requestReset('throttled@example.com');

        await waitForText(driver, 'Too many attempts. Please try again in 14 minutes.');
        expect(await (await waitForButton(driver, 'Submit')).isEnabled()).toBe(true);
    });
});
