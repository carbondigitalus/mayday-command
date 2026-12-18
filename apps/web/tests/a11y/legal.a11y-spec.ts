// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { assertNoHorizontalScroll, scan } from '@mayday-command/a11y-testing';

// Custom Modules
import { siteURL } from './support/constants';
import { openPage } from './support/pages';

/** How long to wait for a page change, in milliseconds. */
const waitMS = 20 * 1000;

/** A legal page of the website, and the footer link that opens it. */
interface LegalPage {
    /** The link's text in the footer's Legal navigation. */
    footerLabel: string;
    /** The page's `h1`, as written. The page draws it in capitals, so a browser reports it that way. */
    heading: string;
    /** How the page is named in test titles and scan reports. */
    label: string;
    /** The page's address. */
    path: string;
    /** The page's title in the browser tab. */
    title: string;
}

const legalPages: LegalPage[] = [
    {
        footerLabel: 'Terms & Conditions',
        heading: 'Terms & Conditions',
        label: 'terms and conditions',
        path: '/legal/terms-conditions',
        title: 'Terms & Conditions | Mayday Command'
    },
    {
        footerLabel: 'Privacy Policy',
        heading: 'Privacy Policy',
        label: 'privacy policy',
        path: '/legal/privacy-policy',
        title: 'Privacy Policy | Mayday Command'
    }
];

/** Describes the headings and sections of the page's main content: how many `h1`s it has, each heading's level in
 * order, and the sections that aren't named by a heading that exists and has text. */
const structureScript = `
    const main = document.querySelector('main');
    const levels = Array.from(main.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((heading) => Number(heading.tagName.slice(1)));
    const unnamedSections = Array.from(main.querySelectorAll('section'))
        .filter((section) => {
            const heading = document.getElementById(section.getAttribute('aria-labelledby') || '');

            return !heading || heading.textContent.trim() === '';
        })
        .map((section) => (section.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40));

    return {
        h1Count: levels.filter((level) => level === 1).length,
        levels,
        sectionCount: main.querySelectorAll('section').length,
        unnamedSections
    };
`;

/** Lists the links in the page's main content that open a new window without saying so. A link's name is its
 * `aria-label`, or else its text, which includes any text only a screen reader gets. */
const unannouncedLinksScript = `
    return Array.from(document.querySelectorAll('main a[target="_blank"]'))
        .filter((link) => !/opens in a new (window|tab)/i.test(link.getAttribute('aria-label') || link.textContent || ''))
        .map((link) => (link.textContent || '').replace(/\\s+/g, ' ').trim() + ' (' + link.getAttribute('href') + ')');
`;

describe('Legal pages accessibility (browser, production build)', () => {
    let driver: WebDriver;

    afterEach(async () => {
        await driver?.quit();
    });

    it.each(legalPages)('W20. the $label page has no violations on a desktop', async ({ label, path }) => {
        driver = await openPage(path, { height: 900, width: 1280 });
        await scan(driver, { label: `${label}, desktop 1280x900` });
    });

    it.each(legalPages)('W21. the $label page has no violations on a phone', async ({ label, path }) => {
        driver = await openPage(path, { height: 812, width: 375 });
        await scan(driver, { label: `${label}, phone 375x812` });
    });

    it.each(legalPages)(
        'W22. the $label page fits a 320px window without scrolling sideways',
        async ({ label, path }) => {
            driver = await openPage(path, { height: 700, width: 320 });
            await assertNoHorizontalScroll(driver, `${label}, 320px`);
        }
    );

    it('W23. gives each legal page a title of its own, apart from the home page', async () => {
        driver = await openPage('/');

        const titles = [(await driver.getTitle()).trim()];

        for (const page of legalPages) {
            await driver.get(`${siteURL}${page.path}`);
            titles.push((await driver.getTitle()).trim());
        }

        expect(titles).toEqual([titles[0], ...legalPages.map((page) => page.title)]);
        expect(new Set(titles).size).toBe(titles.length);
    });

    it.each(legalPages)('W24. the $label page has one h1 and sections named by their headings', async ({ path }) => {
        driver = await openPage(path);

        const structure = await driver.executeScript<{
            h1Count: number;
            levels: number[];
            sectionCount: number;
            unnamedSections: string[];
        }>(structureScript);

        const skipped = structure.levels.filter((level, index) => index > 0 && level - structure.levels[index - 1] > 1);

        expect(structure.h1Count).toBe(1);
        expect(structure.levels[0]).toBe(1);
        expect(skipped).toEqual([]);
        expect(structure.sectionCount).toBeGreaterThan(0);
        expect(structure.unnamedSections).toEqual([]);
    });

    it.each(legalPages)('W25. the $label page says which links open in a new window', async ({ path }) => {
        driver = await openPage(path);

        expect(await driver.executeScript<string[]>(unannouncedLinksScript)).toEqual([]);
    });

    it.each(legalPages)(
        'W26. the footer link "$footerLabel" opens the $label page',
        async ({ footerLabel, heading, path, title }) => {
            driver = await openPage('/');

            await driver
                .findElement(By.xpath(`//footer//nav[@aria-label="Legal"]//a[normalize-space(.)="${footerLabel}"]`))
                .click();
            await driver.wait(async () => (await driver.getCurrentUrl()).endsWith(path), waitMS);
            await driver.wait(
                async () => (await driver.findElement(By.css('h1')).getText()).toLowerCase() === heading.toLowerCase(),
                waitMS
            );

            expect((await driver.getTitle()).trim()).toBe(title);
        }
    );
});
