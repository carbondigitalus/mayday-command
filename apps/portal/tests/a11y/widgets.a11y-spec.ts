// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, setRole } from './support/scan-page';
import { openMenu, openTab, pressButton, seedTag, setDelay, type, waitForText } from './support/page-helpers';
import { appURL } from './support/constants';

describe('Menus and transient states (accessibility)', () => {
    let driver: WebDriver;

    const dashboard = By.xpath('//*[contains(., "Account Email:")]');
    const listbox = By.css('[role="listbox"]');
    const menu = By.css('[role="menu"]');
    const profileMenu = By.css('button[aria-label="Profile menu"]');
    const selectButton = By.css('button[aria-haspopup="listbox"]');

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await setDelay();
        await driver.quit();
    });

    it('E1. the profile menu for a customer has no violations', async () => {
        await openPage(driver, { path: '/', ready: dashboard });
        await openMenu(driver, profileMenu, menu);

        await scan(driver, { label: 'profile menu, customer' });
    });

    it('E2. the profile menu for an admin has no violations', async () => {
        await openPage(driver, { path: '/', ready: dashboard, role: 'platform:admin' });
        await openMenu(driver, profileMenu, menu);
        await waitForText(driver, 'Admin Settings');

        await scan(driver, { label: 'profile menu, admin' });
    });

    it('E3. the organization menu has no violations', async () => {
        await openPage(driver, { path: '/', ready: dashboard });
        await openMenu(driver, By.xpath('//nav//button[contains(normalize-space(.), "Example Organization")]'), menu);

        await scan(driver, { label: 'organization menu' });
    });

    it('E4. the ticket selects, open, have no violations', async () => {
        await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });

        await openMenu(driver, selectButton, listbox);
        await scan(driver, { label: 'create ticket, first select open' });

        await driver.actions().sendKeys('').perform();
        await driver.sleep(300);

        const selects = await driver.findElements(selectButton);

        await selects[1].click();
        await driver.sleep(700);
        await scan(driver, { label: 'create ticket, second select open' });
    });

    it('E6. the account role select, open, has no violations', async () => {
        await openPage(driver, { path: '/admin/accounts/account-9', ready: selectButton, role: 'platform:admin' });
        await openMenu(driver, selectButton, listbox);

        await scan(driver, { label: 'account role select open' });
    });

    it('E7. the loading screen has no violations', async () => {
        await setDelay(4000);
        await setRole();
        await driver.get(`${appURL}/`);
        await driver.wait(async () => (await driver.findElements(By.id('ssr-splash'))).length === 0, 20 * 1000);
        await driver.wait(
            async () => (await driver.findElements(By.css('img[alt="Loading..."]'))).length > 0,
            20 * 1000
        );

        await scan(driver, { label: 'loading screen' });
        await setDelay();
    });

    it('E8. the alerts after saving have no violations', async () => {
        const tagID = await seedTag('Alert tag', 'alert-tag');

        await openPage(driver, { path: `/admin/tags/${tagID}`, ready: By.name('label'), role: 'platform:admin' });
        await type(driver, 'label', ' edited');
        await pressButton(driver, 'Save Changes');
        await waitForText(driver, 'Tag saved.');
        await driver.sleep(700);
        await scan(driver, { label: 'success alert' });

        await openPage(driver, {
            account: { organizationRole: 'organization:admin' },
            path: '/organization/organization-1',
            ready: By.xpath('//*[@role="tab"][normalize-space(.)="Details"]')
        });
        await openTab(driver, 'Details');
        await pressButton(driver, 'Update Organization');
        await waitForText(driver, 'Error Received');
        await driver.sleep(700);
        await scan(driver, { label: 'error alert' });
    });
});
