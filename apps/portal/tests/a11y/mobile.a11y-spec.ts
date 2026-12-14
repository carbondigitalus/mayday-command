// NPM Modules
import { By, Key, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { assertNoHorizontalScroll, describeFocused, pressKey, scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { resetTickets, seedTicket, setAdminExists } from './support/page-helpers';
import { customerRoutes, dashboard, heading, Route, signedOutRoutes, staffRoutes } from './support/routes';

describe('Phone layouts (accessibility)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser({ height: 812, width: 375 });
    });

    afterAll(async () => {
        await resetTickets();
        await driver.quit();
    });

    it('F1. the login page at phone size has no violations', async () => {
        await scanPage(driver, { label: 'login, phone', path: '/login', ready: By.css('form') });
    });

    it('F2. the dashboard at phone size has no violations', async () => {
        await scanPage(driver, { label: 'dashboard, phone', path: '/', ready: dashboard });
    });

    it('F3. the account pages at phone size have no violations', async () => {
        await scanPage(driver, { label: 'account, phone', path: '/account', ready: By.name('firstName') });
    });

    it('F4. the admin area at phone size has no violations', async () => {
        await scanPage(driver, {
            label: 'admin accounts, phone',
            path: '/admin/accounts',
            ready: heading,
            role: 'platform:admin'
        });
    });

    it('F5. a ticket at phone size has no violations', async () => {
        await resetTickets();

        const ticketID = await seedTicket();

        await scanPage(driver, {
            label: 'ticket, phone',
            path: `/ticket/${ticketID}`,
            ready: By.xpath('//h2[contains(., "Printer will not print")]')
        });
    });
});

describe('Phone menu (accessibility)', () => {
    let driver: WebDriver;

    const menu = By.id('portal-menu');
    const menuButton = By.css('button[aria-label="Menu"]');

    beforeAll(async () => {
        driver = await startBrowser({ height: 812, width: 375 });
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('F9. the dashboard at phone size with the menu open has no violations', async () => {
        await openPage(driver, { path: '/', ready: dashboard });
        await (await driver.findElement(menuButton)).click();
        await driver.wait(async () => await (await driver.findElement(menu)).isDisplayed(), 5 * 1000);
        await scan(driver, { label: 'dashboard, phone, menu open' });
    });

    it('F10. the menu opens from its button, says whether it is open, and Escape closes it and returns focus', async () => {
        await openPage(driver, { path: '/', ready: dashboard });

        const button = await driver.findElement(menuButton);

        expect(await button.getAttribute('aria-controls')).toBe('portal-menu');
        expect(await button.getAttribute('aria-expanded')).toBe('false');
        expect(await (await driver.findElement(menu)).isDisplayed()).toBe(false);

        await button.click();

        expect(await button.getAttribute('aria-expanded')).toBe('true');
        expect(await (await driver.findElement(menu)).isDisplayed()).toBe(true);

        await pressKey(driver, Key.ESCAPE);

        expect(await button.getAttribute('aria-expanded')).toBe('false');
        expect(await (await driver.findElement(menu)).isDisplayed()).toBe(false);
        expect(await describeFocused(driver)).toContain('Menu');
    });
});

describe('Reflow at 320 pixels (accessibility)', () => {
    let driver: WebDriver;

    /** Opens each route in turn and fails on the first that scrolls sideways. */
    const reflow = async (routes: Route[]) => {
        for (const route of routes) {
            await openPage(driver, route);
            await assertNoHorizontalScroll(driver, route.path);
        }
    };

    beforeAll(async () => {
        driver = await startBrowser({ height: 640, width: 320 });
    });

    afterAll(async () => {
        await setAdminExists(true);
        await driver.quit();
    });

    it('F6. the signed-out routes do not scroll sideways', async () => {
        await reflow(signedOutRoutes);
    });

    it('F7. the customer routes do not scroll sideways', async () => {
        await reflow(customerRoutes);
    });

    it('F8. the staff and admin routes do not scroll sideways', async () => {
        await reflow(staffRoutes);
    });
});
