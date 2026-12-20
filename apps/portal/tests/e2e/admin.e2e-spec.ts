// NPM Modules
import { By, until, WebDriver, WebElement } from 'selenium-webdriver';

// Custom Modules
import { adminAccountsURL, dashboardURL } from './support/constants';
import {
    recordedRequests,
    setSignedInRole,
    startBrowser,
    waitForButton,
    waitForText,
    waitForURL
} from './support/browser';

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
        await (await waitFor(By.linkText('Back to App'))).click();

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);
    });

    /** The text of each row of the teams table, once it holds `count` of them. */
    const teamRows = async (count: number) => {
        const rows = By.css('table[aria-label="Teams"] tbody tr');

        await driver.wait(async () => (await driver.findElements(rows)).length === count, 20 * 1000);

        return Promise.all(
            (await driver.findElements(rows)).map(async (row) =>
                Promise.all(
                    (await row.findElements(By.css('th, td'))).map(async (cell) => (await cell.getText()).trim())
                )
            )
        );
    };

    it('lists the teams, and adds the one a platform admin creates', async () => {
        await setSignedInRole('platform:admin');
        await driver.get(adminAccountsURL);

        await (await waitFor(By.linkText('Teams'))).click();
        await waitForURL(driver, '/admin/teams');
        expect(await teamRows(1)).toEqual([['Buildings', 'buildings', '3', 'Active', '']]);

        await (await waitFor(By.css('a[href="/admin/teams/create"]'))).click();
        await waitForURL(driver, '/admin/teams/create');
        await (await waitFor(By.name('name'))).sendKeys('IT Support');
        await driver.findElement(By.name('code')).sendKeys('it-support');
        await (await waitForButton(driver, 'Create Team')).click();

        expect(await teamRows(2)).toEqual([
            ['Buildings', 'buildings', '3', 'Active', ''],
            ['IT Support', 'it-support', '0', 'Active', '']
        ]);
        expect(await recordedRequests()).toContainEqual({
            body: { code: 'it-support', name: 'IT Support' },
            method: 'POST',
            path: '/team'
        });
    });

    it('makes someone an agent, edits a team, and adds and removes them', async () => {
        await setSignedInRole('platform:admin');
        await driver.get(`${adminAccountsURL}/account-9`);

        await (await waitFor(By.css('button[aria-haspopup="listbox"]'))).click();
        await (await waitFor(By.css('li[role="option"][data-key="platform:agent"]'))).click();
        await (await waitForButton(driver, 'Save Role')).click();
        await driver.wait(until.elementLocated(By.xpath('//p[text()="Platform Agent"]')), 20 * 1000);

        await (await waitFor(By.linkText('Teams'))).click();
        await (await waitFor(By.linkText('Buildings'))).click();
        await waitForURL(driver, '/admin/teams/team-1');
        await (await waitFor(By.name('name'))).sendKeys(' Team');
        await (await waitForButton(driver, 'Save Changes')).click();
        await waitForText(driver, 'Team saved.');
        await driver.wait(until.elementLocated(By.xpath('//h1[text()="Buildings Team"]')), 20 * 1000);

        await (await waitFor(By.css('[role="tab"][data-key="members"]'))).click();
        await waitForURL(driver, 'tab=members');
        await (await waitForButton(driver, 'Search')).click();
        await (await waitFor(By.css('button[aria-label="Add listed@example.com"]'))).click();
        await (await waitFor(By.css('button[aria-label="Remove listed@example.com"]'))).click();
        await (await waitForButton(driver, 'Yes, Remove')).click();
        await waitForText(driver, 'This team has no members yet.');

        expect(await recordedRequests()).toEqual(
            expect.arrayContaining([
                { body: { role: 'platform:agent' }, method: 'PATCH', path: '/account/admin/account-9/role' },
                {
                    body: { code: 'buildings', isActive: true, name: 'Buildings Team' },
                    method: 'PATCH',
                    path: '/team/team-1'
                },
                { body: { accountID: 'account-9' }, method: 'POST', path: '/team/member/team-1' },
                { body: { accountID: 'account-9' }, method: 'DELETE', path: '/team/member/team-1' }
            ])
        );
    });

    it('creates a ticket tag with the suggested slug, edits it and deletes it', async () => {
        await setSignedInRole('platform:admin');
        await driver.get(adminAccountsURL);

        /** Only the current page's group starts open, so Tickets has to be opened first. The group above it is still
         * sliding open when the page first draws, and the click is refused until it settles. */
        const ticketsGroup = await waitForButton(driver, 'Tickets');

        await driver.wait(async () => {
            try {
                await ticketsGroup.click();

                return true;
            } catch (error) {
                if (error instanceof Error && error.name === 'ElementClickInterceptedError') {
                    return false;
                }

                throw error;
            }
        }, 20 * 1000);
        await (await waitFor(By.linkText('Ticket Tags'))).click();
        await waitForText(driver, 'There are no ticket tags yet.');
        await (await waitFor(By.css('a[href="/admin/ticket-tags/create"]'))).click();
        await waitForURL(driver, '/admin/ticket-tags/create');
        await (await waitFor(By.name('label'))).sendKeys('Needs parts');
        expect(await driver.findElement(By.name('slug')).getAttribute('value')).toBe('needs-parts');
        await (await waitForButton(driver, 'Create Ticket Tag')).click();

        await (await waitFor(By.linkText('Needs parts'))).click();
        await waitForURL(driver, '/admin/ticket-tags/ticket-tag-1');
        await (await waitFor(By.name('label'))).sendKeys(' today');
        await (await waitForButton(driver, 'Save Changes')).click();
        await waitForText(driver, 'Ticket Tag saved.');

        await (await waitForButton(driver, 'Delete Ticket Tag')).click();
        await waitFor(By.xpath('//p[contains(., "This removes the ticket tag from 0 tickets")]'));
        await (await waitForButton(driver, 'Yes, Delete')).click();
        await waitForText(driver, 'There are no ticket tags yet.');

        expect(await recordedRequests()).toEqual(
            expect.arrayContaining([
                { body: { label: 'Needs parts', slug: 'needs-parts' }, method: 'POST', path: '/ticket-tag' },
                {
                    body: { label: 'Needs parts today', slug: 'needs-parts' },
                    method: 'PATCH',
                    path: '/ticket-tag/ticket-tag-1'
                },
                { body: {}, method: 'DELETE', path: '/ticket-tag/ticket-tag-1' }
            ])
        );
    });

    it('offers no Admin Settings to another role, and turns it away from the admin pages', async () => {
        await setSignedInRole('platform:agent');
        await openProfileMenu();

        expect(await driver.findElements(By.linkText('Admin Settings'))).toHaveLength(0);

        await driver.get(adminAccountsURL);

        await driver.wait(until.urlIs(dashboardURL), 20 * 1000);
        expect(await driver.findElements(By.linkText('Back to App'))).toHaveLength(0);
    });
});
