// NPM Modules
import { Builder, By, until, WebDriver, WebElement } from 'selenium-webdriver';
import { ElementNotInteractableError, StaleElementReferenceError } from 'selenium-webdriver/lib/error';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome';

// Custom Modules
import { RecordedRequest } from './stub-api';
import { stubAPIURL } from './constants';

const waitMS = 20 * 1000;

/** A headless Chrome. Selenium Manager finds or downloads the matching driver. */
export function startBrowser(): Promise<WebDriver> {
    const options = new ChromeOptions();

    options.addArguments('--headless=new', '--window-size=1280,900', '--disable-gpu');

    return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

/** Waits for, and returns, the element with this visible text. */
export function waitForText(driver: WebDriver, text: string): Promise<WebElement> {
    return driver.wait(until.elementLocated(By.xpath(`//*[contains(normalize-space(text()), "${text}")]`)), waitMS);
}

/** Waits for a button by its visible label. */
export function waitForButton(driver: WebDriver, label: string): Promise<WebElement> {
    return driver.wait(until.elementLocated(By.xpath(`//button[contains(normalize-space(.), "${label}")]`)), waitMS);
}

/** Clicks a button by its visible label, retrying until it can be clicked. A button is in the page before it is
 * interactable (hydration, an overlay still fading), so a click on a freshly located one can be refused. */
export async function clickButton(driver: WebDriver, label: string): Promise<void> {
    await driver.wait(async () => {
        try {
            await (await waitForButton(driver, label)).click();

            return true;
        } catch (error) {
            if (error instanceof ElementNotInteractableError || error instanceof StaleElementReferenceError) {
                return false;
            }

            throw error;
        }
    }, waitMS);
}

export async function fillLogin(driver: WebDriver, email: string, password: string) {
    // the page has to be drawn before it can be typed into
    const emailInput = await driver.wait(until.elementLocated(By.name('email')), waitMS);

    await driver.wait(until.elementIsVisible(emailInput), waitMS);
    await emailInput.sendKeys(email);
    await driver.findElement(By.name('password')).sendKeys(password);
}

export async function submitLogin(driver: WebDriver, email: string, password = 'Right-Password-1!') {
    await fillLogin(driver, email, password);
    await (await waitForButton(driver, 'Submit')).click();
}

/** Waits until the browser has been sent to a URL containing this text. */
export function waitForURL(driver: WebDriver, text: string) {
    return driver.wait(until.urlContains(text), waitMS);
}

/** What a stub API has been sent so far: the shared one unless `stubURL` names another. */
export async function recordedRequests(stubURL: string = stubAPIURL): Promise<RecordedRequest[]> {
    const response = await fetch(`${stubURL}/__requests`);

    return (await response.json()) as RecordedRequest[];
}

/** Tells a stub API whether the install has its platform:admin. It starts true. The portal remembers once it has seen
 * an admin, so a spec that turns this off for first-run setup needs a stub, and a portal, of its own: `stubURL`. */
export async function setAdminExists(adminExists: boolean, stubURL: string = stubAPIURL): Promise<void> {
    await fetch(`${stubURL}/__admin-exists`, {
        body: JSON.stringify({ adminExists }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });
}

/** Puts the stub API's departments, and who belongs to them, back to how they started. A spec that adds departments
 * should call it when done, since every spec shares the one stub and the order the specs run in can change. */
export async function resetDepartments(): Promise<void> {
    await fetch(`${stubAPIURL}/__reset-departments`, { method: 'POST' });
}

/** Gives the stub API's signed-in account a role, or none. It starts with none; a spec that sets one should clear
 * it when done, since every spec shares the one stub. */
export async function setSignedInRole(role?: string): Promise<void> {
    await fetch(`${stubAPIURL}/__role`, {
        body: JSON.stringify({ role }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });
}
