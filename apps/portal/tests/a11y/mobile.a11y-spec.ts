// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { assertNoHorizontalScroll, startBrowser } from '@mayday-command/a11y-testing';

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
