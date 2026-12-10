// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import { accountWithRole, setupAdminAccount, signedInCustomer } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import { Email, linksOf } from './support/mailbox';
import { addMember, createOrganization } from './support/organizations';
import { backdateStatus, createTicket } from './support/tickets';
import { createReply } from './support/replies';
import TicketService from 'src/ticket/ticket.service';

describe('the emails about a ticket', () => {
    let harness: IntegrationApp;
    let markers = 0;

    beforeAll(async () => {
        harness = await createIntegrationApp();
    });

    /** Every test starts on a new install, so none depends on what another did. */
    beforeEach(async () => {
        await harness.reset();
    });

    afterAll(async () => {
        await harness.close();
    });

    /** The install: an admin and two agents, and the organization Acme with its admin and three members. */
    async function scene() {
        const { account: adminAccount, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const agent = await accountWithRole(harness, admin, 'agent@example.com', AccountRole.PlatformAgent);
        const second = await accountWithRole(harness, admin, 'second@example.com', AccountRole.PlatformAgent);
        const owner = await signedInCustomer(harness, 'owner@example.com');
        const acme = await createOrganization(owner.client, 'Acme');
        const member = await signedInCustomer(harness, 'member@example.com');
        const other = await signedInCustomer(harness, 'other@example.com');

        await addMember(harness, member.account.id, acme, AccountRole.OrganizationMember);
        await addMember(harness, other.account.id, acme, AccountRole.OrganizationMember);

        /** Waits until every email queued so far has been sent. The queue sends one email at a time in the order they
         * were queued, so a ticket opened afterwards for `other` is received only after all earlier emails are. */
        const settle = async () => {
            markers += 1;

            const subject = `Marker ${markers}`;

            await createTicket(admin, { organizationID: acme, requesterID: other.account.id, subject });
            await harness.mailbox.waitFor({ subject: new RegExp(`${subject}$`), to: other.account.email });
        };

        /** The emails about the ticket named `subject`, oldest first, as `recipient <- subject`. */
        const about = (subject: string) =>
            harness.mailbox.emails
                .filter((email) => email.subject.endsWith(`: ${subject}`))
                .map((email) => `${email.to.join(',')} <- ${email.subject.replace(/^\[#\d+\] /, '')}`);

        /** Runs `action`, waits for its emails, and returns the new emails about `subject`, sorted. */
        const emailsFrom = async (subject: string, action: () => Promise<unknown>) => {
            const before = about(subject).length;

            await action();
            await settle();

            return about(subject).slice(before).sort();
        };

        /** The latest email about `subject` to `to`. */
        const latest = (subject: string, to: string): Email =>
            [...harness.mailbox.emails]
                .reverse()
                .find((email) => email.subject.endsWith(`: ${subject}`) && email.to.includes(to)) as Email;

        return { acme, admin, adminAccount, agent, emailsFrom, latest, member, other, owner, second, settle };
    }

    it('I15. emails the requester a receipt and the assignee an alert when staff open a ticket', async () => {
        const { acme, admin, agent, emailsFrom, latest, member } = await scene();
        let ticketID = '';

        expect(
            await emailsFrom('Printer', async () => {
                ticketID = await createTicket(admin, {
                    assignedAccountID: agent.account.id,
                    body: 'SECRET-OPENING-TEXT',
                    organizationID: acme,
                    requesterID: member.account.id,
                    subject: 'Printer'
                });
            })
        ).toEqual([
            'agent@example.com <- New ticket assigned to you: Printer',
            'member@example.com <- We received your request: Printer'
        ]);

        const receipt = latest('Printer', 'member@example.com');
        const alert = latest('Printer', 'agent@example.com');

        expect(receipt.text).toContain('opened a ticket for you');
        expect(alert.text).toContain('opened a ticket and assigned it to you');

        for (const email of [receipt, alert]) {
            expect(linksOf(email)).toContain(`${process.env.PORTAL_URL}/ticket/${ticketID}`);
            expect(email.html).not.toContain('SECRET-OPENING-TEXT');
        }

        expect(
            await emailsFrom('Wifi', async () => {
                await createTicket(member.client, { organizationID: acme, subject: 'Wifi' });
            })
        ).toEqual(['member@example.com <- We received your request: Wifi']);
        expect(latest('Wifi', 'member@example.com').text).toContain('will get back to you');
    });

    it('I15. emails the other side about a reply, never the reply text, and nobody about an internal note', async () => {
        const { acme, admin, agent, emailsFrom, latest, member, owner, settle } = await scene();
        const ticketID = await createTicket(admin, {
            assignedAccountID: agent.account.id,
            organizationID: acme,
            requesterID: member.account.id,
            subject: 'Printer'
        });

        await settle();

        expect(await emailsFrom('Printer', () => createReply(agent.client, ticketID, 'SECRET-STAFF-REPLY'))).toEqual([
            'member@example.com <- New reply: Printer'
        ]);
        expect(latest('Printer', 'member@example.com').html).not.toContain('SECRET-STAFF-REPLY');
        expect(latest('Printer', 'member@example.com').text).toContain('replied to your ticket');

        expect(
            await emailsFrom('Printer', () => createReply(member.client, ticketID, 'SECRET-CUSTOMER-REPLY'))
        ).toEqual(['agent@example.com <- New customer reply: Printer']);
        expect(latest('Printer', 'agent@example.com').html).not.toContain('SECRET-CUSTOMER-REPLY');
        expect(latest('Printer', 'agent@example.com').text).toContain('replied to a ticket assigned to you');

        expect(
            await emailsFrom('Printer', () => createReply(admin, ticketID, 'SECRET-NOTE', { isInternal: 'true' }))
        ).toEqual([]);
        expect(await emailsFrom('Printer', () => createReply(owner.client, ticketID, 'Me too'))).toEqual([
            'agent@example.com <- New customer reply: Printer'
        ]);
        expect(await emailsFrom('Printer', () => createReply(agent.client, ticketID, 'Own words'))).toEqual([
            'member@example.com <- New reply: Printer'
        ]);
    });

    it('I15. alerts a new assignee but not someone who assigns themselves or an unchanged assignee', async () => {
        const { acme, admin, adminAccount, emailsFrom, member, second, settle } = await scene();
        const ticketID = await createTicket(admin, {
            organizationID: acme,
            requesterID: member.account.id,
            subject: 'Printer'
        });

        await settle();

        const assign = (accountID: string) => () =>
            admin.patch(`/ticket/${ticketID}`, { assignedAccountID: accountID });

        expect(await emailsFrom('Printer', assign(adminAccount.id))).toEqual([]);
        expect(await emailsFrom('Printer', assign(second.account.id))).toEqual([
            'second@example.com <- Assigned to you: Printer'
        ]);
        expect(await emailsFrom('Printer', assign(second.account.id))).toEqual([]);
        expect(
            await emailsFrom('Printer', () => admin.patch(`/ticket/${ticketID}`, { assignedAccountID: null }))
        ).toEqual([]);
    });

    it('I15. tells the requester when a ticket is resolved or closed, and about no other status', async () => {
        const { acme, admin, emailsFrom, latest, member, settle } = await scene();
        const ticketID = await createTicket(admin, {
            organizationID: acme,
            requesterID: member.account.id,
            subject: 'Printer'
        });

        await settle();

        const staffSets = (status: TicketStatus) => () => admin.patch(`/ticket/${ticketID}`, { status });
        const memberSets = (status: TicketStatus) => () => member.client.patch(`/ticket/${ticketID}`, { status });

        expect(await emailsFrom('Printer', staffSets(TicketStatus.Pending))).toEqual([]);
        expect(await emailsFrom('Printer', staffSets(TicketStatus.Resolved))).toEqual([
            'member@example.com <- Resolved: Printer'
        ]);
        expect(latest('Printer', 'member@example.com').text).toContain('marked resolved');
        expect(await emailsFrom('Printer', staffSets(TicketStatus.Resolved))).toEqual([]);
        expect(await emailsFrom('Printer', staffSets(TicketStatus.Closed))).toEqual([
            'member@example.com <- Closed: Printer'
        ]);
        expect(latest('Printer', 'member@example.com').text).toContain('Your ticket was closed.');
        expect(await emailsFrom('Printer', memberSets(TicketStatus.Open))).toEqual([]);
        expect(await emailsFrom('Printer', memberSets(TicketStatus.Closed))).toEqual([]);
        expect(await emailsFrom('Printer', staffSets(TicketStatus.Locked))).toEqual([]);
        expect(await emailsFrom('Printer', staffSets(TicketStatus.Open))).toEqual([]);
    });

    it('I15. sends the timer sweep closing a ticket as an automatic close, and its locking as nothing', async () => {
        const { acme, admin, emailsFrom, latest, other } = await scene();
        const ticketID = await createTicket(admin, {
            organizationID: acme,
            requesterID: other.account.id,
            subject: 'Sweep'
        });

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Resolved });
        await emailsFrom('Sweep', async () => undefined);
        await backdateStatus(harness, ticketID, 8);

        expect(await emailsFrom('Sweep', () => harness.app.get(TicketService).applyTimers())).toEqual([
            'other@example.com <- Closed: Sweep'
        ]);
        expect(latest('Sweep', 'other@example.com').text).toContain('closed automatically');

        await backdateStatus(harness, ticketID, 31);

        expect(await emailsFrom('Sweep', () => harness.app.get(TicketService).applyTimers())).toEqual([]);
    });

    it('I15. emails nobody on a deactivated requester', async () => {
        const { acme, admin, agent, emailsFrom, member, settle } = await scene();
        const ticketID = await createTicket(admin, {
            assignedAccountID: agent.account.id,
            organizationID: acme,
            requesterID: member.account.id,
            subject: 'Printer'
        });

        await settle();
        await admin.patch(`/account/admin/${member.account.id}/deactivate`);

        expect(await emailsFrom('Printer', () => createReply(agent.client, ticketID, 'Hello?'))).toEqual([]);
        expect(
            await emailsFrom('Printer', () => admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Resolved }))
        ).toEqual([]);
    });

    it('I15. emails nobody on a deactivated assignee', async () => {
        const { acme, admin, agent, emailsFrom, member, settle } = await scene();
        const ticketID = await createTicket(admin, {
            assignedAccountID: agent.account.id,
            organizationID: acme,
            requesterID: member.account.id,
            subject: 'Printer'
        });

        await settle();
        await admin.patch(`/account/admin/${agent.account.id}/deactivate`);

        expect(await emailsFrom('Printer', () => createReply(member.client, ticketID, 'Anyone there?'))).toEqual([]);
    });
});
