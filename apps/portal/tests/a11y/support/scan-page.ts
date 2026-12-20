// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan } from '@mayday-command/a11y-testing';

// Custom Modules
import { appURL, stubAPIURL } from './constants';

/** How long to wait for the page, in milliseconds. */
const waitMS = 20 * 1000;

/** Who the signed-in account is in its organization. The stub puts everything back to its default each time a page
 * is opened, so a test only names what it changes. */
export interface AccountOptions {
    /** False is an account that still has to create an organization. */
    hasOrganization?: boolean;
    /** True lists a pending invitation for the organization and the account. */
    hasPendingInvitations?: boolean;
    /** False is an account that has not verified its email, which is held at the verify step. */
    isEmailVerified?: boolean;
    /** The role the account holds in its organization, `organization:member` if none is named. */
    organizationRole?: string;
}

/** How long the menus and panels take to finish animating, in milliseconds, so a scan doesn't read a half-faded one
 * as low contrast. */
const settleMS = 700;

/** What to scan, and as whom. */
export interface ScanPageOptions {
    /** Who the account is in its organization. */
    account?: AccountOptions;
    /** Names the page and its state in a failure. */
    label: string;
    /** Where the portal is, `appURL` if none is named. The first-run setup register form is on the fresh-install
     * portal, since the shared one has seen an admin. */
    origin?: string;
    /** The route, such as `/login`. */
    path: string;
    /** The role the stub gives the signed-in account. None leaves the account without one. */
    role?: string;
    /** Something only the finished page has, such as its heading, when hydration alone isn't enough. */
    ready?: By;
}

/** Tells the stub who the signed-in account is in its organization. */
export async function setAccount(account: AccountOptions = {}): Promise<void> {
    await fetch(`${stubAPIURL}/__account`, {
        body: JSON.stringify(account),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });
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
    { account, origin = appURL, path, ready, role }: Omit<ScanPageOptions, 'label'>
): Promise<void> {
    await setRole(role);
    await setAccount(account);
    await driver.get(`${origin}${path}`);
    await driver.wait(async () => (await driver.findElements(By.id('ssr-splash'))).length === 0, waitMS);

    if (ready) {
        await driver.wait(until.elementLocated(ready), waitMS);
    }

    await driver.sleep(settleMS);
}

/** Opens a route with {@link openPage}, then scans it. A violation fails the test. */
export async function scanPage(driver: WebDriver, options: ScanPageOptions): Promise<void> {
    await openPage(driver, options);
    await scan(driver, { label: options.label });
}
