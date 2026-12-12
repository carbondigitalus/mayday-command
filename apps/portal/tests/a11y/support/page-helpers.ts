// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { stubAPIURL } from './constants';

/** How long to wait for the page, in milliseconds. */
const waitMS = 20 * 1000;

/** The password the stub accepts. */
export const validPassword = 'Right-Password-1!';

/** Types into the field with this name. */
export async function type(driver: WebDriver, name: string, text: string): Promise<void> {
    await driver.findElement(By.name(name)).sendKeys(text);
}

/** Waits until this text is on the page, so a scan doesn't read the state before it has appeared. */
export async function waitForText(driver: WebDriver, text: string): Promise<void> {
    await driver.wait(until.elementLocated(By.xpath(`//*[contains(normalize-space(text()), "${text}")]`)), waitMS);
}

/** Presses the button with this visible label. */
export async function pressButton(driver: WebDriver, label: string): Promise<void> {
    const button = await driver.wait(
        until.elementLocated(By.xpath(`//button[contains(normalize-space(.), "${label}")]`)),
        waitMS
    );

    await driver.wait(until.elementIsEnabled(button), waitMS);
    await button.click();
}

/** Tells the stub whether the install has its platform:admin. It starts true; turn it back on when done, since
 * every spec shares the one stub. */
export async function setAdminExists(adminExists: boolean): Promise<void> {
    await fetch(`${stubAPIURL}/__admin-exists`, {
        body: JSON.stringify({ adminExists }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });
}
