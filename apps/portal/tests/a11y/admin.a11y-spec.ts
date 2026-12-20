// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { makeListedAccountStaff, openTab, pressButton, seedTag } from './support/page-helpers';

describe('Admin area (accessibility)', () => {
    let driver: WebDriver;
    let tagID: string;

    const role = 'platform:admin';

    beforeAll(async () => {
        tagID = await seedTag();
        await makeListedAccountStaff();
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('D1. the accounts list has no violations', async () => {
        await scanPage(driver, {
            label: 'admin accounts',
            path: '/admin/accounts',
            ready: By.xpath('//*[contains(., "listed@example.com")]'),
            role
        });
    });

    it('D2. an account with its role select has no violations', async () => {
        await scanPage(driver, {
            label: 'admin account',
            path: '/admin/accounts/account-9',
            ready: By.css('button[aria-haspopup="listbox"]'),
            role
        });
    });

    it('D3. the teams list has no violations', async () => {
        await scanPage(driver, {
            label: 'admin teams',
            path: '/admin/teams',
            ready: By.css('table[aria-label="Teams"]'),
            role
        });
    });

    it('D4. the create team page has no violations', async () => {
        await scanPage(driver, {
            label: 'admin create team',
            path: '/admin/teams/create',
            ready: By.name('name'),
            role
        });
    });

    it('D5. a team with its members has no violations', async () => {
        await openPage(driver, { path: '/admin/teams/team-1', ready: By.name('name'), role });
        await openTab(driver, 'Members');
        await pressButton(driver, 'Search');
        await driver.wait(until.elementLocated(By.css('button[aria-label="Add listed@example.com"]')), 20 * 1000);
        await driver.sleep(700);

        await scan(driver, { label: 'admin team, members' });
    });

    it('D6. the tags list has no violations', async () => {
        await scanPage(driver, {
            label: 'admin tags',
            path: '/admin/tags',
            ready: By.xpath('//*[contains(., "Needs parts")]'),
            role
        });
    });

    it('D7. the create tag page has no violations', async () => {
        await scanPage(driver, {
            label: 'admin create tag',
            path: '/admin/tags/create',
            ready: By.name('label'),
            role
        });
    });

    it('D8. a tag has no violations', async () => {
        await scanPage(driver, { label: 'admin tag', path: `/admin/tags/${tagID}`, ready: By.name('label'), role });
    });
});
