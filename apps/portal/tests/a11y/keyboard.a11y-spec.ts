// Core Modules
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

// NPM Modules
import AxeBuilder from '@axe-core/webdriverjs';
import { By, Key, until, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { describeFocused, pressKey, startBrowser, walkTabOrder } from '@mayday-command/a11y-testing';

// Custom Modules
import { freshAppURL, stubAPIURL } from './support/constants';
import { openPage } from './support/scan-page';
import {
    openTab,
    pressButton,
    resetTickets,
    seedTicket,
    setDelay,
    type,
    validPassword,
    waitForText,
    waitUntilSettled
} from './support/page-helpers';

describe('Keyboard and focus (accessibility)', () => {
    let driver: WebDriver;
    let plainTextFile: string;

    const dashboard = By.xpath('//*[contains(., "Account Email:")]');
    const profileMenu = By.css('button[aria-label="Profile menu"]');
    const selectButton = By.css('button[aria-haspopup="listbox"]');
    const subject = 'Printer will not print';

    /** Opens the seeded ticket as the customer. */
    const openTicket = async () => {
        await resetTickets();

        const ticketID = await seedTicket();

        await openPage(driver, { path: `/ticket/${ticketID}`, ready: By.xpath(`//h2[contains(., "${subject}")]`) });
    };

    /** The tag of the element that has focus, and what it sits inside, for a failure message. */
    const focusedTag = () => driver.executeScript<string>('return document.activeElement.tagName');

    /** Whether the element that has focus is inside the element this selector finds. */
    const isFocusInside = (selector: string) =>
        driver.executeScript<boolean>(
            'const container = document.querySelector(arguments[0]); return Boolean(container) && container.contains(document.activeElement);',
            selector
        );

    /** Puts focus on an element the way tabbing to it would. */
    const focus = async (locator: By) => {
        await driver.executeScript('arguments[0].focus()', await driver.findElement(locator));
    };

    /** A short name for the element that has focus: its `name`, its label, or its text. */
    const focusedName = () =>
        driver.executeScript<string>(
            `const element = document.activeElement;
            return (element.getAttribute('name') || element.getAttribute('aria-label') || element.textContent || '')
                .replace(/\\s+/g, ' ').trim();`
        );

    beforeAll(async () => {
        plainTextFile = join(mkdtempSync(join(tmpdir(), 'a11y-')), 'notes.txt');
        writeFileSync(plainTextFile, 'a short note');
        driver = await startBrowser();
    });

    afterAll(async () => {
        await resetTickets();
        await driver.quit();
    });

    it('K1. the first Tab stop on every layout is a skip link that moves focus to the main content', async () => {
        const layouts = [
            { label: 'public layout', path: '/login', ready: By.css('form') },
            { label: 'portal layout', path: '/', ready: dashboard },
            { label: 'account layout', path: '/account', ready: By.name('firstName') },
            {
                label: 'admin layout',
                path: '/admin/accounts',
                ready: By.xpath('//*[contains(., "listed@example.com")]'),
                role: 'platform:admin'
            }
        ];
        const failures: string[] = [];

        for (const { label, ...options } of layouts) {
            await openPage(driver, options);
            await pressKey(driver, Key.TAB);

            const first = await describeFocused(driver);

            if (!/^a "Skip to .*" \(#/i.test(first)) {
                failures.push(`${label}: the first Tab stop is ${first}`);
            } else {
                await pressKey(driver, Key.ENTER);

                if ((await focusedTag()) !== 'MAIN') {
                    failures.push(`${label}: the skip link leaves focus on ${await focusedTag()}, not <main>`);
                }
            }
        }

        expect(failures).toEqual([]);
    });

    it('K2. the login form is tabbed in order: email, password, show password, submit', async () => {
        await openPage(driver, { path: '/login', ready: By.css('form') });

        const order: string[] = [];

        for (let press = 0; press < 12 && order.length < 4; press += 1) {
            await pressKey(driver, Key.TAB);

            const name = await focusedName();

            if (['email', 'password', 'toggle password visibility', 'Submit'].includes(name)) {
                order.push(name);
            }
        }

        expect(order).toEqual(['email', 'password', 'toggle password visibility', 'Submit']);
    });

    it('K3. Enter in the password field submits the login form', async () => {
        await openPage(driver, { path: '/login', ready: By.css('form') });
        await type(driver, 'email', 'mfa@example.com');
        await type(driver, 'password', validPassword);
        await pressKey(driver, Key.ENTER);

        await waitForText(driver, 'm***@example.com');
    });

    it('K4. Space and Enter on the show-password button reveal and hide the password, and say so', async () => {
        await openPage(driver, { path: '/login', ready: By.css('form') });
        await type(driver, 'password', validPassword);

        const toggle = By.css('button[aria-label="toggle password visibility"]');
        const field = By.name('password');
        const state = async () => ({
            fieldType: await driver.findElement(field).getAttribute('type'),
            label: await driver.findElement(toggle).getAttribute('aria-label'),
            pressed: await driver.findElement(toggle).getAttribute('aria-pressed')
        });
        const before = await state();

        await focus(toggle);
        await pressKey(driver, Key.SPACE);

        const afterSpace = await state();

        await pressKey(driver, Key.ENTER);

        const afterEnter = await state();

        expect(before.fieldType).toBe('password');
        expect(afterSpace.fieldType).toBe('text');
        expect(afterEnter.fieldType).toBe('password');
        expect(afterSpace.label !== before.label || afterSpace.pressed !== before.pressed).toBe(true);
    });

    it('K5. every Tab stop on the login page, dashboard and a ticket shows where focus is', async () => {
        const failures: string[] = [];

        const check = async (label: string) => {
            const walk = await walkTabOrder(driver);

            expect(walk.stops.length).toBeGreaterThan(0);
            failures.push(
                ...walk.stops
                    .filter((stop) => !stop.hasFocusIndicator && !stop.description.startsWith('nextjs-portal'))
                    .map((stop) => `${label}: ${stop.description}`)
            );
        };

        await openPage(driver, { path: '/login', ready: By.css('form') });
        await check('login');
        await openPage(driver, { path: '/', ready: dashboard });
        await check('dashboard');
        await openTicket();
        await check('ticket');

        expect(failures).toEqual([]);
    });

    it('K6. Tab never gets stuck on the login page, dashboard, a ticket or the admin accounts page', async () => {
        const failures: string[] = [];

        const check = async (label: string) => {
            const walk = await walkTabOrder(driver);

            if (!walk.completedCycle) {
                failures.push(`${label}: Tab never left the page`);
            }

            failures.push(
                ...walk.unreachable
                    .filter((description) => !description.startsWith('nextjs-portal'))
                    .map((description) => `${label}: Tab never reached ${description}`)
            );
        };

        await openPage(driver, { path: '/login', ready: By.css('form') });
        await check('login');
        await openPage(driver, { path: '/', ready: dashboard });
        await check('dashboard');
        await openTicket();
        await check('ticket');
        await openPage(driver, {
            path: '/admin/accounts',
            ready: By.xpath('//*[contains(., "listed@example.com")]'),
            role: 'platform:admin'
        });
        await check('admin accounts');

        expect(failures).toEqual([]);
    });

    /** Empties a field that already has a value, by typing, since a plain `clear()` leaves HeroUI's own copy of it. */
    const emptyField = async (name: string) => {
        const input = await driver.findElement(By.name(name));
        const length = (await input.getAttribute('value')).length;

        await input.click();
        await input.sendKeys(Key.END, ...Array<string>(length).fill(Key.BACK_SPACE));
    };

    /** The forms K7 submits empty: how to open each, the button that submits it, the required fields in page order, and the
     * one focus should land on. */
    const emptySubmitCases = [
        {
            button: 'Submit',
            fields: ['email', 'password'],
            label: 'the login form',
            open: () => openPage(driver, { path: '/login', ready: By.css('form') })
        },
        {
            button: 'Verify',
            fields: ['oneTimePasscode'],
            label: 'the second-factor form',
            open: async () => {
                await openPage(driver, { path: '/login', ready: By.css('form') });
                await type(driver, 'email', 'mfa@example.com');
                await type(driver, 'password', validPassword);
                await pressButton(driver, 'Submit');
                await waitForText(driver, 'm***@example.com');
            }
        },
        {
            button: 'Submit',
            fields: ['firstName', 'lastName', 'email', 'password', 'passwordConfirm'],
            label: 'the register form',
            open: () => openPage(driver, { path: '/register', ready: By.name('firstName') })
        },
        {
            button: 'Submit',
            fields: ['email'],
            label: 'the forgot password form',
            open: () => openPage(driver, { path: '/password/forgot', ready: By.name('email') })
        },
        {
            button: 'Submit',
            fields: ['password', 'passwordConfirm'],
            label: 'the reset password form',
            open: () => openPage(driver, { path: '/password/reset?token=reset-token', ready: By.name('password') })
        },
        {
            button: 'Verify',
            fields: ['oneTimePasscode'],
            label: 'the verify email form',
            open: () =>
                openPage(driver, { path: '/verify/email?token=verify-token', ready: By.name('oneTimePasscode') })
        },
        {
            button: 'Submit',
            fields: ['firstName', 'lastName', 'email', 'password', 'passwordConfirm'],
            label: 'the setup register form',
            open: () => openPage(driver, { origin: freshAppURL, path: '/setup/register', ready: By.name('firstName') })
        },
        {
            button: 'Verify',
            fields: ['oneTimePasscode'],
            label: 'the setup verify form',
            open: () =>
                openPage(driver, { path: '/setup/verify?token=verify-token', ready: By.name('oneTimePasscode') })
        },
        {
            button: 'Submit',
            fields: ['firstName', 'lastName'],
            label: 'the account details form',
            open: async () => {
                await openPage(driver, { path: '/account', ready: By.name('firstName') });
                await emptyField('firstName');
                await emptyField('lastName');
            }
        },
        {
            button: 'Submit',
            fields: ['currentPassword', 'password', 'passwordConfirm'],
            label: 'the account security form',
            open: () => openPage(driver, { path: '/account/security', ready: By.name('currentPassword') })
        },
        {
            button: 'Submit',
            fields: ['name'],
            label: 'the create organization form',
            open: async () => {
                await openPage(driver, { path: '/organization', ready: By.css('h1, h2') });
                await pressButton(driver, 'Add Organization');
                await driver.wait(until.elementLocated(By.name('name')), 20 * 1000);
            }
        },
        {
            button: 'Update Organization',
            fields: ['name'],
            label: 'the organization details form',
            open: async () => {
                await openPage(driver, {
                    account: { organizationRole: 'organization:admin' },
                    path: '/organization/organization-1',
                    ready: By.xpath('//*[@role="tab"][normalize-space(.)="Details"]')
                });
                await openTab(driver, 'Details');
                await emptyField('name');
            }
        },
        {
            button: 'Send Invite',
            fields: ['invitedEmail'],
            label: 'the invite member form',
            open: async () => {
                await openPage(driver, {
                    account: { organizationRole: 'organization:admin' },
                    path: '/organization/organization-1',
                    ready: By.xpath('//*[@role="tab"][normalize-space(.)="Members"]')
                });
                await openTab(driver, 'Members');
            }
        },
        {
            button: 'Create Team',
            fields: ['name', 'code'],
            label: 'the create team form',
            open: () =>
                openPage(driver, { path: '/admin/teams/create', ready: By.name('name'), role: 'platform:admin' })
        },
        {
            button: 'Save Changes',
            fields: ['name', 'code'],
            label: 'the team details form',
            open: async () => {
                await openPage(driver, {
                    path: '/admin/teams/team-1',
                    ready: By.name('name'),
                    role: 'platform:admin'
                });
                await emptyField('name');
                await emptyField('code');
            }
        },
        {
            button: 'Create Ticket Tag',
            fields: ['label', 'slug'],
            label: 'the create ticket tag form',
            open: () =>
                openPage(driver, { path: '/admin/ticket-tags/create', ready: By.name('label'), role: 'platform:admin' })
        },
        {
            button: 'Save Changes',
            fields: ['label', 'slug'],
            label: 'the ticket tag details form',
            open: async () => {
                const response = await fetch(`${stubAPIURL}/ticket-tag`, {
                    body: JSON.stringify({ label: 'Billing', slug: 'billing' }),
                    headers: { 'Content-Type': 'application/json' },
                    method: 'POST'
                });
                const id = ((await response.json()) as { data: { id: string } }).data.id;

                await openPage(driver, {
                    path: `/admin/ticket-tags/${id}`,
                    ready: By.name('label'),
                    role: 'platform:admin'
                });
                await emptyField('label');
                await emptyField('slug');
            }
        },
        {
            button: 'Create Ticket',
            fields: ['subject'],
            label: 'the create ticket form',
            open: () => openPage(driver, { path: '/ticket/create', ready: By.name('subject') })
        }
    ];

    it.each(emptySubmitCases)(
        'K7. an empty submit on $label marks each field invalid, describes why, announces it, and focuses the first',
        async ({ button, fields, open }) => {
            await open();
            await pressButton(driver, button);
            await waitUntilSettled(driver);

            const required = await driver.executeScript<{ described: boolean; marked: boolean; name: string }[]>(
                `return Array.from(document.querySelectorAll('input[aria-required="true"]:not([readonly]):not([disabled])')).map((input) => {
                    const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
                    const text = ids.map((id) => (document.getElementById(id) || {}).textContent || '').join('').trim();

                    return {
                        described: text.length > 0,
                        marked: input.getAttribute('aria-invalid') === 'true',
                        name: input.getAttribute('name')
                    };
                });`
            );
            const announced = await driver.executeScript<boolean>(
                `return Array.from(document.querySelectorAll('input[aria-required="true"]:not([readonly]):not([disabled])')).every((input) => {
                    const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);

                    return ids.some((id) => {
                        const element = document.getElementById(id);

                        return Boolean(element) && Boolean(element.closest('[role="alert"], [aria-live]') || element.querySelector('[role="alert"], [aria-live]'));
                    });
                });`
            );

            expect(required.map((field) => field.name)).toEqual(fields);
            expect(required.filter((field) => !field.marked).map((field) => field.name)).toEqual([]);
            expect(required.filter((field) => !field.described).map((field) => field.name)).toEqual([]);
            expect(announced).toBe(true);
            expect(await focusedName()).toBe(fields[0]);
        }
    );

    it('K7. an empty reply marks the message box invalid, describes why, announces it, and focuses it', async () => {
        const id = await seedTicket('open');

        await openPage(driver, { path: `/ticket/${id}`, ready: By.css('#reply-body') });
        await pressButton(driver, 'Send Reply');
        await waitUntilSettled(driver);

        const state = await driver.executeScript<{ announced: boolean; focused: string; marked: boolean }>(
            `const editor = document.getElementById('reply-body');
            const message = document.getElementById(editor.getAttribute('aria-describedby') || '');

            return {
                announced: Boolean(message) && message.getAttribute('role') === 'alert' && message.textContent.trim().length > 0,
                focused: document.activeElement.id,
                marked: editor.getAttribute('aria-invalid') === 'true'
            };`
        );

        expect(state).toEqual({ announced: true, focused: 'reply-body', marked: true });
    });

    it('K7. a weak password is marked invalid, described, announced, and focused on the register form', async () => {
        await openPage(driver, { path: '/register', ready: By.name('firstName') });
        await type(driver, 'firstName', 'Ada');
        await type(driver, 'lastName', 'Lovelace');
        await type(driver, 'email', 'ada@example.com');
        await type(driver, 'password', 'abc');
        await type(driver, 'passwordConfirm', 'abc');
        await pressButton(driver, 'Submit');
        await waitUntilSettled(driver);

        const state = await driver.executeScript<{ announced: boolean; focused: string; marked: string[] }>(
            `const marked = Array.from(document.querySelectorAll('input[aria-invalid="true"]'));
            const message = document.getElementById((document.activeElement.getAttribute('aria-describedby') || '').split(' ')[0]);

            return {
                announced: Boolean(message) && Boolean(message.querySelector('[role="alert"]')) && message.textContent.trim().length > 0,
                focused: document.activeElement.name,
                marked: marked.map((input) => input.name)
            };`
        );

        expect(state).toEqual({ announced: true, focused: 'password', marked: ['password'] });
    });

    it('K7. a missing role on the invite form is announced, and focus goes to the role button', async () => {
        await openPage(driver, {
            account: { organizationRole: 'organization:admin' },
            path: '/organization/organization-1',
            ready: By.xpath('//*[@role="tab"][normalize-space(.)="Members"]')
        });
        await openTab(driver, 'Members');
        await type(driver, 'invitedEmail', 'new.member@example.com');
        await pressButton(driver, 'Send Invite');
        await waitUntilSettled(driver);

        const state = await driver.executeScript<{ announced: boolean; focusedInRole: boolean }>(
            `const select = document.querySelector('select[name="role"]');
            const wrapper = select.closest('[data-slot="base"]') || select.parentElement.parentElement;
            const trigger = wrapper.querySelector('button[aria-haspopup="listbox"]');

            return {
                announced: Boolean(wrapper.querySelector('[data-slot="error-message"] [role="alert"]')),
                focusedInRole: document.activeElement === trigger
            };`
        );

        expect(state).toEqual({ announced: true, focusedInRole: true });
    });

    it('K7. a valid submit goes through without any field marked invalid', async () => {
        await openPage(driver, { path: '/admin/teams/create', ready: By.name('name'), role: 'platform:admin' });
        await type(driver, 'name', 'Facilities');
        await type(driver, 'code', 'facilities');
        await pressButton(driver, 'Create Team');
        await driver.wait(until.urlContains('/admin/teams'), 20 * 1000);
        await driver.wait(async () => !(await driver.getCurrentUrl()).includes('/create'), 20 * 1000);

        expect(await driver.findElements(By.css('[aria-invalid="true"]'))).toHaveLength(0);
    });

    it('K8. the onboarding modal takes focus, keeps it inside, and gives it back when it closes', async () => {
        await openPage(driver, { account: { hasOrganization: false }, path: '/', ready: By.css('[role="dialog"]') });

        expect(await isFocusInside('[role="dialog"]')).toBe(true);

        for (let press = 0; press < 12; press += 1) {
            await pressKey(driver, Key.TAB);

            expect(await isFocusInside('[role="dialog"]')).toBe(true);
        }

        await pressKey(driver, Key.ESCAPE);
        await waitUntilSettled(driver);

        expect(await driver.findElements(By.css('[role="dialog"]'))).toHaveLength(0);
        expect(await focusedTag()).not.toBe('BODY');
    });

    it('K8. the app behind the onboarding modal is inert, and axe finds no hidden focusable controls', async () => {
        await openPage(driver, { account: { hasOrganization: false }, path: '/', ready: By.css('[role="dialog"]') });

        expect(await driver.executeScript<boolean>(`return document.getElementById('__next').inert`)).toBe(true);

        const results = await new AxeBuilder(driver)
            .withRules(['aria-hidden-focus'])
            .exclude('nextjs-portal')
            .analyze();

        expect(results.violations).toEqual([]);
        expect(results.incomplete).toEqual([]);

        await pressKey(driver, Key.ESCAPE);
        await waitUntilSettled(driver);

        expect(await driver.executeScript<boolean>(`return document.getElementById('__next').inert`)).toBe(false);
    });

    it('K8. a modal opened by a button gives focus back to that button when it closes', async () => {
        await openPage(driver, { path: '/organization', ready: By.css('h1, h2') });
        await pressButton(driver, 'Add Organization');
        await driver.wait(until.elementLocated(By.css('[role="dialog"]')), 20 * 1000);
        await pressKey(driver, Key.ESCAPE);
        await waitUntilSettled(driver);

        expect(await driver.findElements(By.css('[role="dialog"]'))).toHaveLength(0);
        expect(await focusedName()).toBe('Add Organization');
    });

    it('K8. focus stays inside the onboarding modal when it moves to its next step', async () => {
        await openPage(driver, { account: { hasOrganization: false }, path: '/', ready: By.css('[role="dialog"]') });
        await pressButton(driver, 'Create an Organization');
        await driver.wait(until.elementLocated(By.name('name')), 20 * 1000);
        await waitUntilSettled(driver);

        expect(await isFocusInside('[role="dialog"]')).toBe(true);
    });

    it('K8. Escape does not close the onboarding modal while the email is unverified', async () => {
        await openPage(driver, { account: { isEmailVerified: false }, path: '/', ready: By.css('[role="dialog"]') });
        await pressKey(driver, Key.ESCAPE);
        await waitUntilSettled(driver);

        expect(await driver.findElements(By.css('[role="dialog"]'))).toHaveLength(1);
        expect(await isFocusInside('[role="dialog"]')).toBe(true);
    });

    it('K9. the profile menu opens with Enter and ArrowDown, moves with the arrows, and Escape returns focus', async () => {
        await openPage(driver, { path: '/', ready: dashboard });
        await focus(profileMenu);
        await pressKey(driver, Key.ENTER);
        await waitUntilSettled(driver);

        const first = await describeFocused(driver);

        expect(first).toContain('[role=menuitem]');

        await pressKey(driver, Key.ARROW_DOWN);

        const second = await describeFocused(driver);

        expect(second).toContain('[role=menuitem]');
        expect(second).not.toBe(first);

        await pressKey(driver, Key.ESCAPE);
        await waitUntilSettled(driver);

        expect(await driver.findElements(By.css('[role="menu"]'))).toHaveLength(0);
        expect(await describeFocused(driver)).toContain('Profile menu');

        await pressKey(driver, Key.ARROW_DOWN);
        await waitUntilSettled(driver);

        expect(await driver.findElements(By.css('[role="menu"]'))).toHaveLength(1);
    });

    it('K10. a select opens with Enter, moves with the arrows, chooses with Enter, and shows the choice', async () => {
        await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });

        const select = (await driver.findElements(selectButton))[1];

        await driver.executeScript('arguments[0].focus()', select);

        const before = await select.getText();

        await pressKey(driver, Key.ENTER);
        await waitUntilSettled(driver);

        expect(await driver.findElements(By.css('[role="listbox"]'))).toHaveLength(1);

        const first = await describeFocused(driver);

        await pressKey(driver, Key.ARROW_DOWN);

        const second = await describeFocused(driver);

        expect(first).toContain('[role=option]');
        expect(second).toContain('[role=option]');
        expect(second).not.toBe(first);

        await pressKey(driver, Key.ENTER);
        await waitUntilSettled(driver);

        expect(await driver.findElements(By.css('[role="listbox"]'))).toHaveLength(0);
        expect(await select.getText()).not.toBe(before);
        expect(await select.getAttribute('aria-expanded')).toBe('false');
    });

    /** The selected tab, and the panel it controls, by what the page says about them. */
    const readTabPanel = () =>
        driver.executeScript<{ controlled: boolean; labelledBy: string | null; selected: string; visible: number }>(
            `const tab = document.querySelector('[role="tab"][aria-selected="true"]');
            const panel = document.getElementById(tab.getAttribute('aria-controls') || '');

            return {
                controlled: Boolean(panel) && panel.getAttribute('role') === 'tabpanel',
                labelledBy: panel ? panel.getAttribute('aria-labelledby') : null,
                selected: tab.id,
                visible: document.querySelectorAll('[role="tabpanel"]:not([hidden])').length
            };`
        );

    /** The pages that have tabs, the key that moves to the next tab, and the one that moves back. */
    const tabPages = [
        {
            label: 'a ticket',
            next: Key.ARROW_RIGHT,
            open: async () => {
                await openTicket();
            },
            previous: Key.ARROW_LEFT
        },
        {
            label: 'a team',
            next: Key.ARROW_RIGHT,
            open: () =>
                openPage(driver, {
                    path: '/admin/teams/team-1',
                    ready: By.css('[role="tab"]'),
                    role: 'platform:admin'
                }),
            previous: Key.ARROW_LEFT
        },
        {
            label: 'an organization',
            next: Key.ARROW_DOWN,
            open: () =>
                openPage(driver, {
                    account: { organizationRole: 'organization:admin' },
                    path: '/organization/organization-1',
                    ready: By.css('[role="tab"]')
                }),
            previous: Key.ARROW_UP
        }
    ];

    it.each(tabPages)(
        'K12. the tabs on $label switch with the arrow keys, and each panel is labelled by its tab',
        async ({ next, open, previous }) => {
            await open();

            const selectedTab = By.css('[role="tab"][aria-selected="true"]');

            await focus(selectedTab);

            const firstTab = await driver.findElement(selectedTab).getText();
            const first = await readTabPanel();

            expect(first.controlled).toBe(true);
            expect(first.labelledBy).toBe(first.selected);
            expect(first.visible).toBe(1);

            await pressKey(driver, next);
            await waitUntilSettled(driver);

            const second = await readTabPanel();

            expect(await driver.findElement(selectedTab).getText()).not.toBe(firstTab);
            expect(second.controlled).toBe(true);
            expect(second.labelledBy).toBe(second.selected);
            expect(second.selected).not.toBe(first.selected);
            expect(second.visible).toBe(1);

            await pressKey(driver, previous);
            await waitUntilSettled(driver);

            expect(await driver.findElement(selectedTab).getText()).toBe(firstTab);
            expect((await readTabPanel()).selected).toBe(first.selected);
        }
    );

    it('K12. a reply being written is still there after switching to Attachments and back', async () => {
        await openTicket();
        await driver.findElement(By.css('#reply-body')).click();
        await driver.findElement(By.css('#reply-body')).sendKeys('Half written reply');
        await openTab(driver, 'Attachments');
        await openTab(driver, 'Details');

        expect(await driver.findElement(By.css('#reply-body')).getText()).toContain('Half written reply');
    });

    it('K12. the tab is in the address, and a reload on it opens that tab', async () => {
        await resetTickets();

        const ticketID = await seedTicket();

        await openPage(driver, { path: `/ticket/${ticketID}`, ready: By.css('[role="tab"]') });
        await openTab(driver, 'Attachments');
        await driver.wait(async () => (await driver.getCurrentUrl()).includes('tab=attachments'), 20 * 1000);
        await openPage(driver, { path: `/ticket/${ticketID}?tab=attachments`, ready: By.css('[role="tab"]') });

        const selected = await driver.findElement(By.css('[role="tab"][aria-selected="true"]')).getText();
        const panel = await readTabPanel();

        expect(selected.startsWith('Attachments')).toBe(true);
        expect(panel.controlled).toBe(true);
        expect(panel.labelledBy).toBe(panel.selected);
    });

    it('K12. Tab moves from the selected ticket tab into its panel', async () => {
        await openTicket();
        await focus(By.css('[role="tab"][aria-selected="true"]'));
        await pressKey(driver, Key.TAB);

        const inside = await driver.executeScript<boolean>(
            `const panel = document.querySelector('[role="tabpanel"]:not([hidden])');

            return panel.contains(document.activeElement);`
        );

        expect(inside).toBe(true);
    });

    it('K13. Tab leaves the reply editor, and its toolbar buttons are named and reachable', async () => {
        await openTicket();

        const toolbarButtons = By.css('[role="toolbar"] button');
        const buttons = await driver.findElements(toolbarButtons);
        const unnamed: string[] = [];
        const names: string[] = [];

        for (const button of buttons) {
            const name = (await button.getAttribute('aria-label')) || (await button.getText());

            if (name) {
                names.push(name);
            } else {
                unnamed.push(await button.getAttribute('outerHTML'));
            }
        }

        expect(buttons.length).toBeGreaterThan(0);
        expect(unnamed).toEqual([]);

        const walk = await walkTabOrder(driver);

        expect(walk.stops.some((stop) => names.some((name) => stop.description.includes(name)))).toBe(true);

        await driver.findElement(By.css('[contenteditable="true"]')).click();
        await pressKey(driver, Key.TAB);

        expect(await isFocusInside('[contenteditable="true"]')).toBe(false);
    });

    it('K14. files are attached and removed with the keyboard alone, with focus visible', async () => {
        await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });

        const walk = await walkTabOrder(driver);

        expect(walk.stops.some((stop) => stop.description.includes('Browse files'))).toBe(true);

        await driver.findElement(By.css('input[type="file"]')).sendKeys(plainTextFile);
        await waitForText(driver, 'notes.txt');

        const remove = By.css('button[aria-label="Remove notes.txt"]');

        await focus(remove);

        const style = await driver.executeScript<{ boxShadow: string; outlineStyle: string; outlineWidth: string }>(
            `const style = getComputedStyle(document.activeElement);
            return { boxShadow: style.boxShadow, outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };`
        );

        expect(style.outlineStyle !== 'none' || style.boxShadow !== 'none').toBe(true);

        await pressKey(driver, Key.ENTER);
        await waitUntilSettled(driver);

        expect(await driver.findElements(remove)).toHaveLength(0);
    });

    it('K15. after following a link to another page, the title changes and focus moves off the old link', async () => {
        await openPage(driver, { path: '/', ready: dashboard });

        const titleBefore = await driver.getTitle();

        await driver.findElement(By.css('a[href="/ticket"]')).click();
        await driver.wait(async () => (await driver.getCurrentUrl()).endsWith('/ticket'), 20 * 1000);
        await driver.sleep(1000);

        const focusedLink = await driver.executeScript<boolean>(
            'return document.activeElement.tagName === "A" && document.activeElement.getAttribute("href") === "/ticket"'
        );

        expect(await driver.getTitle()).not.toBe(titleBefore);
        expect(focusedLink).toBe(false);
        expect(await focusedTag()).not.toBe('BODY');
    });

    /** Whether the element that has focus is the page's main content. */
    const isMainFocused = () => driver.executeScript<boolean>('return document.activeElement.id === "main-content"');

    it('K15. after a form sends the visitor to another page, focus is on that page, not on the page behind', async () => {
        await openPage(driver, { path: '/admin/teams/create', ready: By.name('name'), role: 'platform:admin' });
        await type(driver, 'name', 'Reception');
        await type(driver, 'code', 'reception');
        await pressButton(driver, 'Create Team');
        await driver.wait(async () => (await driver.getCurrentUrl()).endsWith('/admin/teams'), 20 * 1000);
        await driver.sleep(1000);

        expect(await isMainFocused()).toBe(true);
    });

    it('K15. after browser Back, focus is on the page that comes back, not on the body', async () => {
        await openPage(driver, { path: '/', ready: dashboard });
        await driver.findElement(By.css('a[href="/ticket"]')).click();
        await driver.wait(async () => (await driver.getCurrentUrl()).endsWith('/ticket'), 20 * 1000);
        await driver.sleep(1000);
        await driver.navigate().back();
        await driver.wait(async () => !(await driver.getCurrentUrl()).endsWith('/ticket'), 20 * 1000);
        await driver.sleep(1000);

        expect(await isMainFocused()).toBe(true);
    });

    it('K15. switching a tab keeps focus on the tab', async () => {
        await openTicket();
        await openTab(driver, 'Attachments');

        const focused = await driver.executeScript<{ role: string | null; selected: string | null }>(
            'return { role: document.activeElement.getAttribute("role"), selected: document.activeElement.getAttribute("aria-selected") };'
        );

        expect(focused).toEqual({ role: 'tab', selected: 'true' });
    });

    it('K15. a slow page still ends with focus on its main content', async () => {
        await openPage(driver, { path: '/', ready: dashboard });

        try {
            await setDelay(1500);
            await driver.findElement(By.css('a[href="/ticket"]')).click();
            await driver.wait(async () => (await driver.getCurrentUrl()).endsWith('/ticket'), 20 * 1000);
            await driver.sleep(4000);

            expect(await isMainFocused()).toBe(true);
        } finally {
            await setDelay();
        }
    });

    it('K16. once the page has loaded, no loading screen is left over the content', async () => {
        await openPage(driver, { path: '/', ready: dashboard });

        const splash = await driver.findElements(By.id('ssr-splash'));
        const overlays = await driver.executeScript<number>(
            `return Array.from(document.querySelectorAll('[role="status"]')).filter((element) =>
                element.getClientRects().length > 0 && !element.closest('[inert]')).length;`
        );

        expect(splash).toHaveLength(0);
        expect(overlays).toBe(0);
    });

    it('K17. on a desktop the menu is always shown, and the phone menu button is not', async () => {
        await openPage(driver, { path: '/', ready: dashboard });

        expect(await (await driver.findElement(By.id('portal-menu'))).isDisplayed()).toBe(true);
        expect(await (await driver.findElement(By.css('button[aria-label="Menu"]'))).isDisplayed()).toBe(false);
    });
});
