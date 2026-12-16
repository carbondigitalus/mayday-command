// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { assertNoHorizontalScroll, scan } from '@mayday-command/a11y-testing';

// Custom Modules
import { openMobileMenu, openPage, openProjectMenu } from './support/pages';

describe('Home page states accessibility (browser, production build)', () => {
    let driver: WebDriver;

    afterEach(async () => {
        await driver?.quit();
    });

    it('W4. has no violations with the mobile menu open', async () => {
        driver = await openPage('/', { height: 812, width: 375 });
        await openMobileMenu(driver);
        await scan(driver, { label: 'home, phone 375x812, menu open' });
    });

    it('W5. has no violations with the Project menu open', async () => {
        driver = await openPage('/', { height: 900, width: 1280 });
        await openProjectMenu(driver);
        await scan(driver, { label: 'home, desktop 1280x900, Project menu open' });
    });

    it('W16. names the Project menu on the element that has the role', async () => {
        driver = await openPage('/', { height: 900, width: 1280 });
        await openProjectMenu(driver);

        const menus = await driver.findElements(By.css('[role="menu"]'));

        expect(menus).toHaveLength(1);
        expect(await menus[0].getAttribute('aria-label')).toBe('Project');
    });

    it('W6. has no violations on the page for an unknown address', async () => {
        driver = await openPage('/no-such-page');
        await scan(driver, { label: 'not found, desktop 1280x900' });
    });

    it('W7. fits a 320px window without scrolling sideways', async () => {
        driver = await openPage('/', { height: 700, width: 320 });
        await assertNoHorizontalScroll(driver, 'home, 320px');
    });
});
