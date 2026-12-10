// NPM Modules
import { By, until, WebDriver, WebElement } from 'selenium-webdriver';

const waitMS = 20 * 1000;

/** Waits for an element to be on the page and visible. */
export async function waitFor(driver: WebDriver, locator: By): Promise<WebElement> {
    const element = await driver.wait(until.elementLocated(locator), waitMS);

    return driver.wait(until.elementIsVisible(element), waitMS);
}

/** A message in a ticket's conversation, which is not the one being typed in the editor. */
export function sentMessage(text: string): By {
    return By.xpath(`//ol[@aria-label="Conversation"]//p[contains(., "${text}")]`);
}

/** Types into the field with this name once it is drawn. */
export async function type(driver: WebDriver, name: string, text: string): Promise<void> {
    await (await waitFor(driver, By.name(name))).sendKeys(text);
}

/** Types into the message editor with this ID, in its formatted view. */
export async function write(driver: WebDriver, id: string, text: string): Promise<void> {
    await (await waitFor(driver, By.id(id))).sendKeys(text);
}

/** Opens the select with this label and picks the option with this text. */
export async function choose(driver: WebDriver, label: string, option: string): Promise<void> {
    const trigger = await waitFor(
        driver,
        By.xpath(`//label[normalize-space(.)="${label}"]/following::button[@data-slot="trigger"][1]`)
    );

    /** Centered, so the page's fixed header isn't over it. */
    await driver.executeScript('arguments[0].scrollIntoView({ block: "center" })', trigger);
    await trigger.click();
    await (await waitFor(driver, By.xpath(`//li[@role="option"][normalize-space(.)="${option}"]`))).click();
}
