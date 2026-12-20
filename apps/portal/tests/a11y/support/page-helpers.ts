// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { stubAPIURL } from './constants';

/** How long to wait for the page, in milliseconds. */
const waitMS = 20 * 1000;

/** How long a tab takes to finish switching, in milliseconds, so a scan doesn't read the old panel. */
const tabAnimationMS = 500;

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

/** Opens the tab with this name, in a page of vertical tabs. */
export async function openTab(driver: WebDriver, name: string): Promise<void> {
    const tab = await driver.wait(
        until.elementLocated(By.xpath(`//*[@role="tab"][starts-with(normalize-space(.), "${name}")]`)),
        waitMS
    );

    await tab.click();
    await driver.sleep(tabAnimationMS);
}

/** Adds a ticket to the stub, in this status and assigned to the signed-in account or not, and answers its ID. */
export async function seedTicket(status = 'open', isAssignedToMe = false): Promise<string> {
    const response = await fetch(`${stubAPIURL}/__ticket`, {
        body: JSON.stringify({ isAssignedToMe, status }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });

    return ((await response.json()) as { data: { id: string } }).data.id;
}

/** Empties the stub's tickets. */
export async function resetTickets(): Promise<void> {
    await fetch(`${stubAPIURL}/__reset-tickets`, { method: 'POST' });
}

/** Adds a ticket tag to the stub, and answers its ID. */
export async function seedTicketTag(label = 'Needs parts', slug = 'needs-parts'): Promise<string> {
    const response = await fetch(`${stubAPIURL}/ticket-tag`, {
        body: JSON.stringify({ label, slug }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });

    return ((await response.json()) as { data: { id: string } }).data.id;
}

/** Gives the stub's listed account a platform role, so the team member search finds it. */
export async function makeListedAccountStaff(): Promise<void> {
    await fetch(`${stubAPIURL}/account/admin/account-9/role`, {
        body: JSON.stringify({ role: 'platform:agent' }),
        headers: { 'Content-Type': 'application/json' },
        method: 'PATCH'
    });
}

/** Makes the stub wait this long before it answers, so a page can be seen while it loads. 0 turns it off. */
export async function setDelay(delayMS = 0): Promise<void> {
    await fetch(`${stubAPIURL}/__delay`, {
        body: JSON.stringify({ delayMS }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });
}

/** How long a menu or list takes to finish opening, in milliseconds. */
const menuAnimationMS = 700;

/** Clicks this element, then waits for a menu or list it opens to finish drawing. */
export async function openMenu(driver: WebDriver, trigger: By, opened: By): Promise<void> {
    await (await driver.wait(until.elementLocated(trigger), waitMS)).click();
    await driver.wait(until.elementLocated(opened), waitMS);
    await driver.sleep(menuAnimationMS);
}
