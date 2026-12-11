// NPM Modules
import { WebDriver } from 'selenium-webdriver';

// Custom Modules
import { openMobileMenu, openPage, openProjectMenu } from './support/pages';

/** Lists the links that open a new window without saying so, in the page as it is now. A link's name is its
 * `aria-label`, or else its text, which includes any text only a screen reader gets. */
const unannouncedLinksScript = `
    return Array.from(document.querySelectorAll('a[target="_blank"]'))
        .filter((link) => link.getClientRects().length > 0)
        .filter((link) => !/opens in a new (window|tab)/i.test(link.getAttribute('aria-label') || link.textContent || ''))
        .map((link) => (link.textContent || '').replace(/\\s+/g, ' ').trim() + ' (' + link.getAttribute('href') + ')');
`;

/** Lists the places where the style sheet changes the order the page's content is read in: a row or column laid out in
 * reverse, or a child given an explicit `order`. A screen reader and the Tab key follow the page's own order, not the
 * drawn one. */
const reorderedScript = `
    const describe = (element) =>
        element.tagName.toLowerCase() + ' "' + (element.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40) + '"';

    return Array.from(document.querySelectorAll('*')).flatMap((element) => {
        const style = getComputedStyle(element);
        const isFlexOrGrid = /flex|grid/.test(style.display);
        const found = [];

        if (isFlexOrGrid && /reverse/.test(style.flexDirection) && element.children.length > 1) {
            found.push(describe(element) + ' is laid out in ' + style.flexDirection);
        }

        if (isFlexOrGrid) {
            Array.from(element.children)
                .filter((child) => getComputedStyle(child).order !== '0')
                .forEach((child) => found.push(describe(child) + ' has order ' + getComputedStyle(child).order));
        }

        return found;
    });
`;

describe('Home page document accessibility (browser, production build)', () => {
    let driver: WebDriver;

    afterEach(async () => {
        await driver?.quit();
    });

    it('W8. gives each page a title of its own', async () => {
        driver = await openPage('/');

        const home = await driver.getTitle();

        await driver.get(`${await driver.getCurrentUrl()}no-such-page`);

        const missing = await driver.getTitle();

        expect(home).toContain('Mayday Command');
        expect(missing).toContain('Mayday Command');
        expect(missing).not.toBe(home);
    });

    it('W9. leaves the reading order to the page, not to the style sheet', async () => {
        driver = await openPage('/');

        expect(await driver.executeScript<string[]>(reorderedScript)).toEqual([]);
    });

    it('W15. says which links open in a new window', async () => {
        driver = await openPage('/', { height: 900, width: 1280 });
        const closed = await driver.executeScript<string[]>(unannouncedLinksScript);

        await openProjectMenu(driver);
        const projectOpen = await driver.executeScript<string[]>(unannouncedLinksScript);

        await driver.quit();
        driver = await openPage('/', { height: 812, width: 375 });
        await openMobileMenu(driver);
        const phoneMenuOpen = await driver.executeScript<string[]>(unannouncedLinksScript);

        expect({ closed, phoneMenuOpen, projectOpen }).toEqual({ closed: [], phoneMenuOpen: [], projectOpen: [] });
    });
});
