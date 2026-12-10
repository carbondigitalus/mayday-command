// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { loginURL } from './constants';
import { clickButton, fillLogin, waitForURL } from '../../e2e/support/browser';

/** Opens the login page afresh and submits these credentials. */
export async function signIn(driver: WebDriver, email: string, password: string): Promise<void> {
    await driver.get(loginURL);
    await fillLogin(driver, email, password);
    await clickButton(driver, 'Submit');
}

/** Signs out through the profile menu, and waits for the login page that follows. */
export async function signOut(driver: WebDriver): Promise<void> {
    const menu = await driver.wait(until.elementLocated(By.css('[aria-label="Profile menu"]')), 20 * 1000);

    await menu.click();

    const logout = await driver.wait(
        until.elementLocated(By.xpath('//*[@role="menuitem"][contains(normalize-space(.), "Logout")]')),
        20 * 1000
    );

    await driver.wait(until.elementIsVisible(logout), 20 * 1000);
    await logout.click();
    await waitForURL(driver, '/login');
}
