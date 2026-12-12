// Core Modules
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

// NPM Modules
import { By, Key, until, WebDriver, WebElement } from 'selenium-webdriver';

// Custom Modules
import { stubAPIURL, ticketsURL } from './support/constants';
import {
    recordedRequests,
    resetDepartments,
    setSignedInRole,
    startBrowser,
    waitForButton,
    waitForText,
    waitForURL
} from './support/browser';

describe('Tickets (browser)', () => {
    let driver: WebDriver;

    beforeAll(async () => {
        driver = await startBrowser();
    });

    /** Every other spec expects an account with no role and the one department, so the stub is put back once this
     * one is done. */
    afterAll(async () => {
        await setSignedInRole();
        await resetDepartments();
        await driver.quit();
    });

    /** Waits for an element to be on the page and visible. */
    const waitFor = async (locator: By): Promise<WebElement> => {
        const element = await driver.wait(until.elementLocated(locator), 20 * 1000);

        return driver.wait(until.elementIsVisible(element), 20 * 1000);
    };

    /** Types into the field with this name once it is drawn. */
    const type = async (name: string, text: string) => (await waitFor(By.name(name))).sendKeys(text);

    /** Types into the message editor with this ID, in its formatted view. */
    const write = async (id: string, text: string) => (await waitFor(By.id(id))).sendKeys(text);

    /** A paragraph in the conversation, which is not the one being typed in the editor. */
    const sentMessage = (text: string) => By.xpath(`//ol[@aria-label="Conversation"]//p[contains(., "${text}")]`);

    /** Opens the select with this label and picks the option with this text. */
    const choose = async (label: string, option: string) => {
        const trigger = await waitFor(
            By.xpath(`//label[normalize-space(.)="${label}"]/following::button[@data-slot="trigger"][1]`)
        );

        /** Centered, so the page's fixed header isn't over it. */
        await driver.executeScript('arguments[0].scrollIntoView({ block: "center" })', trigger);
        await trigger.click();
        await (await waitFor(By.xpath(`//li[@role="option"][normalize-space(.)="${option}"]`))).click();
    };

    /** The requests the stub got for tickets, so a test can check what the browser sent. */
    const ticketRequests = async () => (await recordedRequests()).filter(({ path }) => path.startsWith('/ticket'));

    it('lets a customer open a ticket with a file, and reply to it', async () => {
        await setSignedInRole();

        const folder = mkdtempSync(join(tmpdir(), 'mayday-ticket-'));
        const file = join(folder, 'note.txt');

        writeFileSync(file, 'Some notes.');

        await driver.get(ticketsURL);
        await (await waitFor(By.xpath('//a[normalize-space(.)="Create Ticket"]'))).click();
        await waitForURL(driver, '/ticket/create');

        await type('subject', 'Printer offline');
        await write('ticket-body', 'The printer is down.');
        await (await driver.wait(until.elementLocated(By.id('ticket-files')), 20 * 1000)).sendKeys(file);
        await waitForText(driver, 'note.txt');
        await (await waitForButton(driver, 'Create Ticket')).click();

        await waitForURL(driver, '/ticket/ticket-1');
        await waitFor(By.xpath('//h2[contains(., "Printer offline")]'));
        await waitFor(By.xpath('//p[contains(., "The printer is down.")]'));
        await waitFor(By.linkText('note.txt'));

        await write('reply-body', 'It is still down.');
        await (await waitForButton(driver, 'Send Reply')).click();
        await waitFor(sentMessage('It is still down.'));

        expect(await ticketRequests()).toEqual([
            {
                body: {
                    body: 'The printer is down.',
                    files: ['note.txt'],
                    organizationID: 'organization-1',
                    priority: 'normal',
                    subject: 'Printer offline',
                    type: 'general'
                },
                method: 'POST',
                path: '/ticket'
            },
            { body: { body: 'It is still down.' }, method: 'POST', path: '/ticket/message/ticket-1' }
        ]);
    });

    it('lets a customer close the ticket, and then reopen it', async () => {
        await setSignedInRole();
        await driver.get(`${ticketsURL}/ticket-1`);

        await (await waitForButton(driver, 'Close Ticket')).click();
        await waitFor(By.xpath('//li[contains(., "changed the status from Open to Closed")]'));
        await (await waitForButton(driver, 'Reopen Ticket')).click();
        await waitFor(By.xpath('//li[contains(., "changed the status from Closed to Open")]'));
    });

    it('lets staff assign the ticket to themselves, add an internal note, and close it', async () => {
        await setSignedInRole('platform:agent');
        await driver.get(`${ticketsURL}/ticket-1`);

        await waitFor(By.xpath('//h2[contains(., "Printer offline")]'));
        await choose('Assignee', 'Assign to me');
        await waitFor(By.xpath('//li[contains(., "changed the assignee from nobody to Jane Doe")]'));

        await (await waitFor(By.css('input[role="switch"][aria-label^="Internal note"]'))).click();
        await write('reply-body', 'Checked the fuse.');
        await (await waitForButton(driver, 'Add Note')).click();
        await waitFor(sentMessage('Checked the fuse.'));
        await waitForText(driver, 'Internal note');

        await choose('Status', 'Closed');
        await waitFor(By.xpath('//li[contains(., "changed the status from Open to Closed")]'));

        const requests = await ticketRequests();

        expect(requests.slice(-3)).toEqual([
            { body: { assignedAccountID: 'account-1' }, method: 'PATCH', path: '/ticket/ticket-1' },
            {
                body: { body: 'Checked the fuse.', isInternal: 'true' },
                method: 'POST',
                path: '/ticket/message/ticket-1'
            },
            { body: { status: 'closed' }, method: 'PATCH', path: '/ticket/ticket-1' }
        ]);
    });

    it('lists the ticket for staff, with its assignee', async () => {
        await setSignedInRole('platform:agent');
        await driver.get(ticketsURL);

        await waitFor(By.xpath('//a[normalize-space(.)="Printer offline"]'));
        await waitForText(driver, 'Jane Doe');
    });

    it('lets a customer write in Markdown, and link text in a reply', async () => {
        await setSignedInRole();
        await driver.get(`${ticketsURL}/create`);

        await type('subject', 'Formatted request');
        await (await waitFor(By.css('input[role="switch"]'))).click();
        await (
            await waitFor(By.css('textarea[aria-label="Message (Markdown)"]'))
        ).sendKeys('**Important** and _urgent_');
        await (await waitForButton(driver, 'Create Ticket')).click();

        await waitForURL(driver, '/ticket/ticket-2');
        await waitFor(By.xpath('//ol[@aria-label="Conversation"]//strong[text()="Important"]'));
        await waitFor(By.xpath('//ol[@aria-label="Conversation"]//em[text()="urgent"]'));

        await write('reply-body', 'see the docs');
        await (
            await waitFor(By.id('reply-body'))
        ).sendKeys(Key.chord(process.platform === 'darwin' ? Key.COMMAND : Key.CONTROL, 'a'));
        await (await waitFor(By.css('button[aria-label="Link"]'))).click();
        await driver.wait(until.alertIsPresent(), 20 * 1000);

        const prompt = await driver.switchTo().alert();

        await prompt.sendKeys('https://example.com/docs');
        await prompt.accept();
        await (await waitForButton(driver, 'Send Reply')).click();

        const link = await waitFor(By.xpath('//ol[@aria-label="Conversation"]//a[normalize-space(.)="see the docs"]'));

        expect(await link.getAttribute('href')).toBe('https://example.com/docs');
        expect(await link.getAttribute('target')).toBe('_blank');

        const requests = (await ticketRequests()).slice(-2);

        expect(requests[0].body).toMatchObject({ body: '**Important** and _urgent_', subject: 'Formatted request' });
        expect(requests[1].body).toEqual({ body: '[see the docs](https://example.com/docs)' });
    });

    /** Sends the stub a request directly, to set up what a test looks at, and gives back its `data`. */
    const seed = async (method: string, path: string, body: object) => {
        const response = await fetch(`${stubAPIURL}${path}`, {
            body: JSON.stringify(body),
            headers: { 'Content-Type': 'application/json' },
            method
        });

        return ((await response.json()) as { data: { id: string } }).data;
    };

    /** Gives the stub a department the signed-in account belongs to and one it doesn't, a ticket in each, and a closed
     * one in the first, plus one with no department. */
    const seedDepartmentTickets = async () => {
        const mine = await seed('POST', '/department', { code: 'harbor-desk', name: 'Harbor Desk' });
        const other = await seed('POST', '/department', { code: 'dock-crew', name: 'Dock Crew' });

        await seed('POST', `/department/member/${mine.id}`, { accountID: 'account-1' });

        await seed('POST', '/ticket', { body: 'x', departmentID: mine.id, subject: 'Harbor open' });
        const finished = await seed('POST', '/ticket', { body: 'x', departmentID: mine.id, subject: 'Harbor closed' });

        await seed('PATCH', `/ticket/${finished.id}`, { status: 'closed' });
        await seed('POST', '/ticket', { body: 'x', departmentID: other.id, subject: 'Dock open' });
        await seed('POST', '/ticket', { body: 'x', subject: 'No department' });
    };

    /** The subject links in the ticket list. */
    const listedSubjects = async () =>
        Promise.all(
            (await driver.findElements(By.css('table[aria-label="Tickets"] tbody tr td:nth-child(2) a'))).map((link) =>
                link.getText()
            )
        );

    it('shows staff only the active tickets of their departments, reached from the sidebar', async () => {
        await seedDepartmentTickets();
        await setSignedInRole('platform:agent');
        await driver.get(ticketsURL);

        await waitFor(By.xpath('//a[normalize-space(.)="Printer offline"]'));
        await (
            await waitFor(By.xpath('//nav[@aria-label="Portal menu"]//a[normalize-space(.)="Department Tickets"]'))
        ).click();
        await waitForURL(driver, '/ticket/department');

        await waitFor(By.xpath('//h1[normalize-space(.)="Department Tickets"]'));
        await waitFor(By.xpath('//a[normalize-space(.)="Harbor open"]'));
        await waitForText(driver, 'Harbor Desk');

        expect(await listedSubjects()).toEqual(['Harbor open']);
    });

    /** Waits until the ticket list shows exactly these subjects, whatever their order. */
    const waitForSubjects = async (expected: string[]) => {
        await driver.wait(async () => {
            const subjects = await listedSubjects();

            return (
                subjects.length === expected.length && [...subjects].sort().join('|') === [...expected].sort().join('|')
            );
        }, 20 * 1000);
    };

    it('narrows department tickets to one department, and widens the status to include closed ones', async () => {
        const pier = await seed('POST', '/department', { code: 'pier-team', name: 'Pier Team' });

        await seed('POST', `/department/member/${pier.id}`, { accountID: 'account-1' });
        await seed('POST', '/ticket', { body: 'x', departmentID: pier.id, subject: 'Pier open' });
        await setSignedInRole('platform:agent');
        await driver.get(`${ticketsURL}/department`);

        await waitForSubjects(['Harbor open', 'Pier open']);

        await choose('Department', 'Pier Team');
        await (await waitForButton(driver, 'Search')).click();
        await waitForSubjects(['Pier open']);

        await choose('Department', 'Harbor Desk');
        await (await waitForButton(driver, 'Search')).click();
        await waitForSubjects(['Harbor open']);

        await choose('Status', 'Any');
        await (await waitForButton(driver, 'Search')).click();
        await waitForSubjects(['Harbor closed', 'Harbor open']);

        await choose('Status', 'Closed');
        await (await waitForButton(driver, 'Search')).click();
        await waitForSubjects(['Harbor closed']);

        await (await waitForButton(driver, 'Reset')).click();
        await waitForSubjects(['Harbor open', 'Pier open']);
    });

    it('shows staff their own active tickets, reached from the sidebar, and widens the status to include closed ones', async () => {
        const mineOpen = await seed('POST', '/ticket', { body: 'x', subject: 'Mine open' });
        const mineClosed = await seed('POST', '/ticket', { body: 'x', subject: 'Mine closed' });

        await seed('PATCH', `/ticket/${mineOpen.id}`, { assignedAccountID: 'account-1' });
        await seed('PATCH', `/ticket/${mineClosed.id}`, { assignedAccountID: 'account-1' });
        await seed('PATCH', `/ticket/${mineClosed.id}`, { status: 'closed' });
        await seed('POST', '/ticket', { body: 'x', subject: 'Nobody open' });
        await setSignedInRole('platform:agent');
        await driver.get(ticketsURL);

        await waitFor(By.xpath('//a[normalize-space(.)="Printer offline"]'));
        await (await waitFor(By.xpath('//nav[@aria-label="Portal menu"]//a[normalize-space(.)="My Tickets"]'))).click();
        await waitForURL(driver, '/ticket/mine');

        await waitFor(By.xpath('//h1[normalize-space(.)="My Tickets"]'));
        await waitForSubjects(['Mine open']);

        const highlighted = await driver.findElements(By.css('nav[aria-label="Portal menu"] a[aria-current="page"]'));

        expect(await Promise.all(highlighted.map((link) => link.getText()))).toEqual(['My Tickets']);
        expect(await driver.findElements(By.xpath('//label[normalize-space(.)="Assignee"]'))).toHaveLength(0);

        await choose('Status', 'Any');
        await (await waitForButton(driver, 'Search')).click();
        await waitForSubjects(['Mine closed', 'Mine open', 'Printer offline']);

        await (await waitForButton(driver, 'Reset')).click();
        await waitForSubjects(['Mine open']);
    });
});
