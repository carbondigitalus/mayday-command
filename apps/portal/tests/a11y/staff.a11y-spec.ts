// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { pressButton, resetTickets, seedTicket, waitForText, waitUntilSettled } from './support/page-helpers';

describe('Staff tickets (accessibility)', () => {
    let driver: WebDriver;

    const role = 'platform:agent';
    const subject = 'Printer will not print';

    /** Opens the seeded ticket as an agent. */
    const openTicket = async () => {
        await resetTickets();

        const ticketID = await seedTicket('open', true);

        await openPage(driver, {
            path: `/ticket/${ticketID}`,
            ready: By.xpath(`//h2[contains(., "${subject}")]`),
            role
        });
    };

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await resetTickets();
        await driver.quit();
    });

    it('C1. the team tickets have no violations', async () => {
        await resetTickets();
        await seedTicket();

        await scanPage(driver, {
            label: 'team tickets',
            path: '/ticket/team',
            ready: By.xpath(`//a[contains(., "${subject}")]`),
            role
        });
    });

    it('C2. a ticket as staff has no violations', async () => {
        await openTicket();

        await scan(driver, { label: 'staff ticket' });
    });

    it('C3. a ticket with an internal note has no violations', async () => {
        await openTicket();
        await driver.findElement(By.css('input[role="switch"][aria-label^="Internal note"]')).click();
        await driver.findElement(By.css('[contenteditable="true"]')).sendKeys('Checked the fuse.');
        await pressButton(driver, 'Add Note');
        await waitForText(driver, 'Internal note');
        await waitUntilSettled(driver);

        await scan(driver, { label: 'staff ticket, internal note' });
    });

    it('C4. the ticket list with a filter open has no violations', async () => {
        await resetTickets();
        await seedTicket();
        await openPage(driver, { path: '/ticket', ready: By.xpath(`//a[contains(., "${subject}")]`), role });
        await driver.findElement(By.css('aside[aria-label="Search tickets"] button[aria-haspopup="listbox"]')).click();
        await waitUntilSettled(driver);

        await scan(driver, { label: 'ticket list, filter open' });
    });

    it('C5. the ticket list with nothing found has no violations', async () => {
        await resetTickets();
        await openPage(driver, { path: '/ticket', ready: By.css('main h1'), role });
        await waitForText(driver, 'No tickets');

        await scan(driver, { label: 'ticket list, nothing found' });
    });
});
