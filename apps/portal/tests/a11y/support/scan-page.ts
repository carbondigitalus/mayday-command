// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan } from '@mayday-command/a11y-testing';

// Custom Modules
import { appURL, stubAPIURL } from './constants';

/** How long to wait for the page, in milliseconds. */
const waitMS = 20 * 1000;

/** What to scan, and as whom. */
export interface ScanPageOptions {
    /** Names the page and its state in a failure. */
    label: string;
    /** The route, such as `/login`. */
    path: string;
    /** The role the stub gives the signed-in account. None leaves the account without one. */
    role?: string;
    /** Something only the finished page has, such as its heading, when hydration alone isn't enough. */
    ready?: By;
}

/** Gives the stub's signed-in account this role, or none. */
export async function setRole(role?: string): Promise<void> {
    await fetch(`${stubAPIURL}/__role`, {
        body: JSON.stringify({ role }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });
}

/** Opens a route as this role, and waits until the app has hydrated (it removes the loading splash then) and the
 * page has drawn what `ready` names. */
export async function openPage(
    driver: WebDriver,
    { path, ready, role }: Omit<ScanPageOptions, 'label'>
): Promise<void> {
    await setRole(role);
    await driver.get(`${appURL}${path}`);
    await driver.wait(async () => (await driver.findElements(By.id('ssr-splash'))).length === 0, waitMS);

    if (ready) {
        await driver.wait(until.elementLocated(ready), waitMS);
    }
}

/** Opens a route with {@link openPage}, then scans it. A violation fails the test. */
export async function scanPage(driver: WebDriver, options: ScanPageOptions): Promise<void> {
    await openPage(driver, options);
    await scan(driver, { label: options.label });
}
