// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, setRole } from './support/scan-page';
import {
    openMenu,
    openTab,
    pressButton,
    seedTicket,
    seedTicketTag,
    setDelay,
    type,
    waitForText,
    waitUntilSettled
} from './support/page-helpers';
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
        await waitUntilSettled(driver);

        const selects = await driver.findElements(selectButton);

        await selects[1].click();
        await waitUntilSettled(driver);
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
        const ticketTagID = await seedTicketTag('Alert ticket tag', 'alert-tag');

        await openPage(driver, {
            path: `/admin/ticket-tags/${ticketTagID}`,
            ready: By.name('label'),
            role: 'platform:admin'
        });
        await type(driver, 'label', ' edited');
        await pressButton(driver, 'Save Changes');
        await waitForText(driver, 'Ticket Tag saved.');
        await waitUntilSettled(driver);
        await scan(driver, { label: 'success alert' });

        await openPage(driver, {
            account: { organizationRole: 'organization:admin' },
            path: '/organization/organization-1',
            ready: By.xpath('//*[@role="tab"][normalize-space(.)="Details"]')
        });
        await openTab(driver, 'Details');
        await pressButton(driver, 'Update Organization');
        await waitForText(driver, 'Error Received');
        await waitUntilSettled(driver);
        await scan(driver, { label: 'error alert' });
    });

    /** The names of the elements this selector finds, from `aria-label` or the elements `aria-labelledby` points at. */
    const namesOf = (selector: string) =>
        driver.executeScript<string[]>(
            `return Array.from(document.querySelectorAll(arguments[0])).map((element) => {
                const ids = (element.getAttribute('aria-labelledby') || '').split(' ').filter(Boolean);

                return element.getAttribute('aria-label') || ids.map((id) => (document.getElementById(id) || {}).textContent || '').join(' ').trim();
            });`,
            selector
        );

    /** The widgets HeroUI also copies the name of onto a wrapper that has no role. Each name has to stay on the element
     * that has the role, since that is the one a screen reader announces. */
    const namedWidgets = [
        {
            label: 'the profile menu',
            names: ['Profile Actions'],
            open: async () => {
                await openPage(driver, { path: '/', ready: dashboard });
                await openMenu(driver, profileMenu, menu);
            },
            selector: '[role="menu"]'
        },
        {
            label: 'the organization menu',
            names: ['Organization Selection'],
            open: async () => {
                await openPage(driver, { path: '/', ready: dashboard });
                await openMenu(
                    driver,
                    By.xpath('//nav//button[contains(normalize-space(.), "Example Organization")]'),
                    menu
                );
            },
            selector: '[role="menu"]'
        },
        {
            label: 'the ticket tabs',
            names: ['Ticket sections'],
            open: async () => {
                const id = await seedTicket();

                await openPage(driver, { path: `/ticket/${id}`, ready: By.css('[role="tab"]') });
            },
            selector: '[role="tablist"]'
        },
        {
            label: 'the team tabs',
            names: ['Team sections'],
            open: () =>
                openPage(driver, {
                    path: '/admin/teams/team-1',
                    ready: By.css('[role="tab"]'),
                    role: 'platform:admin'
                }),
            selector: '[role="tablist"]'
        },
        {
            label: 'the organization tabs',
            names: ['Options'],
            open: () =>
                openPage(driver, {
                    account: { organizationRole: 'organization:admin' },
                    path: '/organization/organization-1',
                    ready: By.css('[role="tab"]')
                }),
            selector: '[role="tablist"]'
        },
        {
            label: 'a select list',
            names: ['Organization'],
            open: async () => {
                await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });
                await openMenu(driver, selectButton, listbox);
            },
            selector: '[role="listbox"]'
        }
    ];

    it.each(namedWidgets)('E9. $label is named on the element that has the role', async ({ names, open, selector }) => {
        await open();

        expect(await namesOf(selector)).toEqual(names);
    });

    it('E9. the sidebar sections are buttons named by their text', async () => {
        await openPage(driver, { path: '/', ready: dashboard, role: 'platform:admin' });

        const sections = await driver.findElements(
            By.xpath('//nav//button[@aria-expanded][normalize-space(.)="Tickets"]')
        );

        expect(sections).toHaveLength(1);
    });

    /** The repeated IDs on the page that aren't HeroUI's known one. HeroUI's `Select` gives its list's `id` to the real
     * `ul[role="listbox"]` and, through `filterDOMProps`, to the role-less `div` around it, and no
     * prop of ours stops that. Only that pair is allowed; a repeat of any other ID, or of that ID anywhere else,
     * is returned. */
    const unexpectedRepeatedIDs = () =>
        driver.executeScript<string[]>(
            `const byID = new Map();

            document.querySelectorAll('[id]').forEach((element) => {
                byID.set(element.id, [...(byID.get(element.id) || []), element]);
            });

            const isKnownPair = ([first, second]) => {
                const list = [first, second].find((element) => element.matches('ul[role="listbox"]'));
                const wrapper = [first, second].find((element) => element.matches('div:not([role])'));

                return Boolean(list && wrapper && wrapper.contains(list));
            };

            return [...byID.entries()]
                .filter(([, elements]) => elements.length > 1 && !(elements.length === 2 && isKnownPair(elements)))
                .map(([id, elements]) => id + ': ' + elements.map((element) => element.outerHTML.slice(0, 80)).join(' | '));`
        );

    const openSelects = [
        {
            label: 'the first create ticket select',
            open: async () => {
                await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });
                await openMenu(driver, selectButton, listbox);
            }
        },
        {
            label: 'the second create ticket select',
            open: async () => {
                await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });
                await (await driver.findElements(selectButton))[1].click();
                await waitUntilSettled(driver);
            }
        },
        {
            label: 'the account role select',
            open: async () => {
                await openPage(driver, {
                    path: '/admin/accounts/account-9',
                    ready: selectButton,
                    role: 'platform:admin'
                });
                await openMenu(driver, selectButton, listbox);
            }
        },
        {
            label: 'the ticket list filter',
            open: async () => {
                await openPage(driver, { path: '/ticket', ready: selectButton });
                await openMenu(driver, selectButton, listbox);
            }
        }
    ];

    it.each(openSelects)('E10. $label, open, repeats no ID beyond the one HeroUI repeats', async ({ open }) => {
        await open();

        expect(await unexpectedRepeatedIDs()).toEqual([]);
    });
});
