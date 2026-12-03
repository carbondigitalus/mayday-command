// NPM Modules
import { By, until, WebDriver, WebElement } from 'selenium-webdriver';

// Custom Modules
import { adminAccountsURL, dashboardURL } from './support/constants';
import { setSignedInRole, startBrowser, waitForText, waitForURL } from './support/browser';

describe('Admin area (browser)', () => {
    let driver: WebDriver;

    const profileMenu = By.css('button[aria-label="Profile menu"]');

    beforeAll(async () => {
        driver = await startBrowser();
    });

    /** Every other spec expects an account with no role, so the stub is put back once this one is done. */
    afterAll(async () => {
        await setSignedInRole();
        await driver.quit();
    });

    /** Waits for an element to be on the page and visible. */
    const waitFor = async (locator: By): Promise<WebElement> => {
        const element = await driver.wait(until.elementLocated(locator), 20 * 1000);

        return driver.wait(until.elementIsVisible(element), 20 * 1000);
    };

    /** Opens the dashboard and then the avatar menu. */
    const openProfileMenu = async () => {
        await driver.get(dashboardURL);
        await (await waitFor(profileMenu)).click();
        await waitFor(By.linkText('My Account'));
    };

    it('takes a platform admin from the avatar menu to an account, and back to the portal', async () => {
        await setSignedInRole('platform:admin');
        await openProfileMenu();

        await (await waitFor(By.linkText('Admin Settings'))).click();
        await waitForURL(driver, '/admin/accounts');
        await (await waitForText(driver, 'listed@example.com')).click();

        await waitForURL(driver, '/admin/accounts/account-9');
        await waitForText(driver, 'Account Status');
        await (await waitFor(By.linkText('Back to Mayday Command'))).click();

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);
    });

    it('offers no Admin Settings to another role, and turns it away from the admin pages', async () => {
        await setSignedInRole('platform:agent');
        await openProfileMenu();

        expect(await driver.findElements(By.linkText('Admin Settings'))).toHaveLength(0);

        await driver.get(adminAccountsURL);

        await driver.wait(until.urlIs(dashboardURL), 20 * 1000);
        expect(await driver.findElements(By.linkText('Back to Mayday Command'))).toHaveLength(0);
    });
});
