// Core Modules
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { openTab, pressButton, resetTickets, seedTicket, waitForText, waitUntilSettled } from './support/page-helpers';

describe('Tickets (accessibility)', () => {
    let driver: WebDriver;
    let refusedFile: string;

    const subject = 'Printer will not print';

    /** Opens the seeded ticket in this status, as the customer. */
    const openTicket = async (status = 'open') => {
        await resetTickets();

        const ticketID = await seedTicket(status);

        await openPage(driver, { path: `/ticket/${ticketID}`, ready: By.xpath(`//h2[contains(., "${subject}")]`) });
    };

    beforeAll(async () => {
        refusedFile = join(mkdtempSync(join(tmpdir(), 'a11y-')), 'program.exe');
        writeFileSync(refusedFile, 'not a document');
        driver = await startBrowser();
    });

    afterAll(async () => {
        await resetTickets();
        await driver.quit();
    });

    it('B8. the ticket list has no violations', async () => {
        await resetTickets();
        await seedTicket();

        await scanPage(driver, {
            label: 'ticket list',
            path: '/ticket',
            ready: By.xpath(`//*[contains(., "${subject}")]`)
        });
    });

    it('B9. my tickets, a page for staff, have no violations', async () => {
        await resetTickets();
        await seedTicket('open', true);

        await scanPage(driver, {
            label: 'my tickets',
            role: 'platform:agent',
            path: '/ticket/mine',
            ready: By.xpath(`//*[contains(., "${subject}")]`)
        });
    });

    it('B10. the create ticket page has no violations', async () => {
        await scanPage(driver, { label: 'create ticket', path: '/ticket/create', ready: By.name('subject') });
    });

    it('B11. the create ticket page with field errors has no violations', async () => {
        await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });
        await pressButton(driver, 'Create Ticket');
        await waitUntilSettled(driver);

        await scan(driver, { label: 'create ticket, empty submit' });
    });

    it('B12. the create ticket page with a refused attachment has no violations', async () => {
        await openPage(driver, { path: '/ticket/create', ready: By.name('subject') });
        await driver.findElement(By.css('input[type="file"]')).sendKeys(refusedFile);
        await waitUntilSettled(driver);

        await scan(driver, { label: 'create ticket, refused attachment' });
    });

    it('B13. a ticket with its conversation and attachments has no violations', async () => {
        await openTicket();

        await scan(driver, { label: 'ticket, conversation' });
    });

    it('B14. a ticket with the reply editor focused has no violations', async () => {
        await openTicket();
        await driver.findElement(By.css('[contenteditable="true"]')).click();

        await scan(driver, { label: 'ticket, reply editor focused' });
    });

    it('B15. each tab of a ticket has no violations', async () => {
        await openTicket();

        await openTab(driver, 'Attachments');
        await waitForText(driver, 'printer-log.txt');
        await scan(driver, { label: 'ticket, attachments tab' });

        await openTab(driver, 'Details');
        await scan(driver, { label: 'ticket, details tab' });
    });

    it('B16. a locked ticket has no violations', async () => {
        await openTicket('locked');

        await scan(driver, { label: 'ticket, locked' });
    });
});
