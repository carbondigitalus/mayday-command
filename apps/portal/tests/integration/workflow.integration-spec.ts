// Core Modules
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

// NPM Modules
import { By, until, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { createCustomer, createOrganization, createTicket, seedAdmin, signInToAPI, testPassword } from './support/api';
import { adminAccountsURL, dashboardURL, mailPort, portalURL } from './support/constants';
import { resetDatabase } from './support/database';
import { signIn, signOut } from './support/session';
import { choose, sentMessage, type, waitFor, write } from './support/ui';
import { linksOf, Mailbox, oneTimePasscodeOf, startMailbox } from '../../../api/tests/integration/support/mailbox';
import { clickButton, fillLogin, startBrowser, waitForText, waitForURL } from '../e2e/support/browser';

describe('Organizations and tickets against the real API (browser)', () => {
    let driver: WebDriver;
    let mailbox: Mailbox;

    const admin = 'admin@example.com';
    const owner = 'owner@example.com';

    beforeAll(async () => {
        mailbox = await startMailbox(mailPort);
    });

    /** Every test starts on an installed portal with one verified admin, in a browser with no session. */
    beforeEach(async () => {
        await resetDatabase();
        await seedAdmin(mailbox, admin);
        driver = await startBrowser();
    });

    afterEach(async () => {
        await driver?.quit();
    });

    afterAll(async () => {
        await mailbox?.close();
    });

    /** Signs in and waits for the dashboard, so the next page opens with the session in place. */
    const signInAs = async (email: string) => {
        await signIn(driver, email, testPassword);
        await waitForText(driver, 'Account Email:');
    };

    /** Makes the organization Acme and its admin, the owner, through the API. */
    const seedOrganization = async () => {
        await createCustomer(mailbox, owner);

        const cookie = await signInToAPI(owner);

        return { cookie, organizationID: await createOrganization(cookie, 'Acme') };
    };

    it('P5. lets an owner create an organization and invite someone who registers and joins', async () => {
        const invitee = 'invitee@example.com';

        await createCustomer(mailbox, owner);
        await signInAs(owner);

        await clickButton(driver, 'Create an Organization');
        await type(driver, 'name', 'Acme');
        await clickButton(driver, 'Submit');

        await driver.wait(
            async () => (await driver.findElements(By.xpath('//h3[contains(., "Create Organization")]'))).length === 0,
            20 * 1000
        );

        await driver.get(`${portalURL}/organization`);
        await (await waitFor(driver, By.xpath('//a[.//h3[normalize-space(.)="Acme"]]'))).click();
        await (await waitFor(driver, By.xpath('//*[@role="tab"][normalize-space(.)="Members"]'))).click();

        await type(driver, 'invitedEmail', invitee);
        await choose(driver, 'Role', 'Organization Member');
        await clickButton(driver, 'Send Invite');
        await waitForText(driver, invitee);

        const invitation = await mailbox.waitFor({ subject: /invited to/, timeoutMS: 30000, to: invitee });
        const link = linksOf(invitation).find((href) => href.includes('/invitation/accept?token='));

        expect(link?.startsWith(portalURL)).toBe(true);

        await signOut(driver);
        await driver.get(link as string);
        await waitFor(driver, By.xpath('//p[contains(., "invited you to join Acme as Organization Member")]'));
        await clickButton(driver, 'Accept');

        await waitForURL(driver, '/register?invitationToken=');
        expect(await (await waitFor(driver, By.name('email'))).getAttribute('value')).toBe(invitee);

        await type(driver, 'firstName', 'Ivy');
        await type(driver, 'lastName', 'Vitee');
        await type(driver, 'password', testPassword);
        await type(driver, 'passwordConfirm', testPassword);
        await clickButton(driver, 'Submit');

        await waitForURL(driver, '/verify/email?token=');

        const verification = await mailbox.waitFor({ subject: /^Verify your email/, timeoutMS: 30000, to: invitee });

        await type(driver, 'oneTimePasscode', oneTimePasscodeOf(verification));
        await clickButton(driver, 'Verify');

        await waitForURL(driver, '/login?invitationToken=');
        await fillLogin(driver, invitee, testPassword);
        await clickButton(driver, 'Submit');
        await waitForText(driver, 'Account Email:');

        await driver.get(`${portalURL}/organization`);
        await waitFor(driver, By.xpath('//a[.//h3[normalize-space(.)="Acme"]]'));
    });

    it('P6. lets a customer open a ticket with a file, download it, and get a receipt', async () => {
        await seedOrganization();

        const folder = mkdtempSync(join(tmpdir(), 'mayday-integration-'));
        const file = join(folder, 'screenshot.png');
        const bytes = Buffer.concat([
            Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
            Buffer.alloc(64, 7)
        ]);

        writeFileSync(file, bytes);

        try {
            await signInAs(owner);
            await driver.get(`${portalURL}/ticket/create`);

            await type(driver, 'subject', 'Printer offline');
            await write(driver, 'ticket-body', 'The printer is down.');
            await (await driver.wait(until.elementLocated(By.id('ticket-files')), 20 * 1000)).sendKeys(file);
            await waitForText(driver, 'screenshot.png');
            await clickButton(driver, 'Create Ticket');

            await waitFor(driver, By.xpath('//h2[contains(., "Printer offline")]'));
            await waitFor(driver, sentMessage('The printer is down.'));

            const href = await (await waitFor(driver, By.linkText('screenshot.png'))).getAttribute('href');
            const session = await driver.manage().getCookie(process.env.COOKIE_NAME as string);
            const download = await fetch(href, { headers: { Cookie: `${session.name}=${session.value}` } });

            expect(download.status).toBe(200);
            expect(Buffer.from(await download.arrayBuffer())).toEqual(bytes);

            await mailbox.waitFor({
                subject: /We received your request: Printer offline$/,
                timeoutMS: 30000,
                to: owner
            });
        } finally {
            rmSync(folder, { force: true, recursive: true });
        }
    });

    it('P7. shows the customer a staff reply but not an internal note, and reopens on their answer', async () => {
        const { cookie, organizationID } = await seedOrganization();
        const ticketURL = `${portalURL}/ticket/${await createTicket(cookie, organizationID, 'Printer offline')}`;

        await signInAs(admin);
        await driver.get(ticketURL);
        await waitFor(driver, By.xpath('//h2[contains(., "Printer offline")]'));

        await choose(driver, 'Status', 'Pending');
        await waitFor(driver, By.xpath('//li[contains(., "changed the status from Open to Pending")]'));

        await write(driver, 'reply-body', 'We are looking into it.');
        await clickButton(driver, 'Send Reply');
        await waitFor(driver, sentMessage('We are looking into it.'));

        await (await waitFor(driver, By.css('input[role="switch"][aria-label^="Internal note"]'))).click();
        await write(driver, 'reply-body', 'Check the fuse.');
        await clickButton(driver, 'Add Note');
        await waitFor(driver, sentMessage('Check the fuse.'));

        await signOut(driver);
        await signInAs(owner);
        await driver.get(ticketURL);

        await waitFor(driver, sentMessage('We are looking into it.'));
        expect(await driver.findElements(sentMessage('Check the fuse.'))).toHaveLength(0);

        await write(driver, 'reply-body', 'It is still down.');
        await clickButton(driver, 'Send Reply');
        await waitFor(driver, sentMessage('It is still down.'));
        await waitFor(driver, By.xpath('//li[contains(., "changed the status from Pending to Open")]'));
    });

    it('P8. sends a signed-out visitor to login, and keeps a customer out of the admin area', async () => {
        for (const path of ['/ticket', '/admin/accounts']) {
            await driver.get(`${portalURL}${path}`);
            await waitForURL(driver, '/login');
        }

        await seedOrganization();
        await signInAs(owner);

        for (const url of [adminAccountsURL, `${portalURL}/admin`]) {
            await driver.get(url);
            await driver.wait(until.urlIs(dashboardURL), 20 * 1000);
            await waitForText(driver, 'Account Email:');
            expect(await driver.findElements(By.xpath(`//*[contains(text(), "${admin}")]`))).toHaveLength(0);
        }
    });
});
