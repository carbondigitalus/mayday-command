// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser, Viewport } from '@mayday-command/a11y-testing';

// Custom Modules
import { siteURL } from './constants';

/** How long to wait for the page, in milliseconds. */
const waitMS = 20 * 1000;

/** How long the menus take to finish opening, in milliseconds, so a scan doesn't read a half-drawn one. */
const animationMS = 600;

/** The button that opens and closes the mobile menu. */
export const menuButton = By.css('header button[aria-label$="menu"]');

/** A link only the mobile menu has, since the desktop navigation's copy of it is hidden on a phone. */
const mobileMenuLink = By.xpath('//ul[contains(@class, "mobile-nav-wrapper")]//a[normalize-space(.)="Self-Hosting"]');

/** The "Project" button in the desktop navigation. */
export const projectButton = By.xpath('//header//button[normalize-space(.)="Project"]');

/** Opens a page of the website in a new browser of this size, and waits until it has drawn its heading. */
export async function openPage(path: string, viewport: Viewport = {}): Promise<WebDriver> {
    const driver = await startBrowser(viewport);

    await driver.get(`${siteURL}${path}`);
    await driver.wait(until.elementLocated(By.css('h1')), waitMS);

    return driver;
}

/** Waits until a menu has finished opening. */
export async function settle(driver: WebDriver): Promise<void> {
    await driver.sleep(animationMS);
}

/** Opens the mobile menu, which only phone-sized windows show. */
export async function openMobileMenu(driver: WebDriver): Promise<void> {
    await driver.wait(until.elementLocated(menuButton), waitMS);
    await driver.findElement(menuButton).click();
    await driver.wait(until.elementLocated(mobileMenuLink), waitMS);
    await driver.wait(until.elementIsVisible(driver.findElement(mobileMenuLink)), waitMS);
    await settle(driver);
}

/** Opens the "Project" menu, which only wide windows show. */
export async function openProjectMenu(driver: WebDriver): Promise<void> {
    await driver.wait(until.elementLocated(projectButton), waitMS);
    await driver.findElement(projectButton).click();
    await driver.wait(until.elementLocated(By.css('[role="menu"]')), waitMS);
    await settle(driver);
}
