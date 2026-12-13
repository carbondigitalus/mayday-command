// NPM Modules
import { By, Key, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { describeFocused, pressKey, walkTabOrder } from '@mayday-command/a11y-testing';

// Custom Modules
import { menuButton, openPage, projectButton, settle } from './support/pages';

describe('Home page keyboard accessibility (browser, production build)', () => {
    let driver: WebDriver;

    afterEach(async () => {
        await driver?.quit();
    });

    /** Puts focus on an element the way tabbing to it would. */
    const focus = async (locator: By) => {
        await driver.executeScript('arguments[0].focus()', await driver.findElement(locator));
    };

    it('W10. offers a skip link first, which moves focus to the main content', async () => {
        driver = await openPage('/');
        await pressKey(driver, Key.TAB);

        const first = await describeFocused(driver);

        expect(first).toMatch(/^a "Skip to .*" \(#/i);

        await pressKey(driver, Key.ENTER);

        const tag = await driver.executeScript<string>('return document.activeElement.tagName');

        expect(tag).toBe('MAIN');
    });

    it('W11. shows where focus is on every element Tab reaches', async () => {
        driver = await openPage('/', { height: 900, width: 1280 });

        const walk = await walkTabOrder(driver);

        expect(walk.stops.length).toBeGreaterThan(0);
        expect(walk.stops.filter((stop) => !stop.hasFocusIndicator).map((stop) => stop.description)).toEqual([]);
    });

    it('W12. lets Tab reach every control and move on, with no trap', async () => {
        driver = await openPage('/', { height: 900, width: 1280 });

        const walk = await walkTabOrder(driver);

        expect(walk.completedCycle).toBe(true);
        expect(walk.unreachable).toEqual([]);
    });

    it('W13. opens and closes the mobile menu from the keyboard', async () => {
        driver = await openPage('/', { height: 812, width: 375 });

        const button = await driver.findElement(menuButton);
        const controls = await button.getAttribute('aria-controls');

        expect(await button.getAttribute('aria-expanded')).toBe('false');
        expect(controls).toBeTruthy();

        await focus(menuButton);
        await pressKey(driver, Key.ENTER);
        await settle(driver);

        expect(await button.getAttribute('aria-expanded')).toBe('true');
        expect(await driver.findElements(By.id(controls))).toHaveLength(1);

        await pressKey(driver, Key.ESCAPE);
        await settle(driver);

        expect(await button.getAttribute('aria-expanded')).toBe('false');
        expect(await describeFocused(driver)).toMatch(/^button/);
        expect(await describeFocused(driver)).toMatch(/menu/i);
    });

    it('W14. opens and closes the Project menu from the keyboard', async () => {
        driver = await openPage('/', { height: 900, width: 1280 });
        await focus(projectButton);
        await pressKey(driver, Key.ENTER);
        await settle(driver);

        const first = await describeFocused(driver);

        expect(first).toContain('[role=menuitem]');

        await pressKey(driver, Key.ARROW_DOWN);

        const second = await describeFocused(driver);

        expect(second).toContain('[role=menuitem]');
        expect(second).not.toBe(first);

        await pressKey(driver, Key.ESCAPE);
        await settle(driver);

        expect(await driver.findElements(By.css('[role="menu"]'))).toHaveLength(0);
        expect(await describeFocused(driver)).toContain('Project');
    });
});
