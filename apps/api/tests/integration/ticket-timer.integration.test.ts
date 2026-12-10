// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import { setupAdminAccount, signedInCustomer } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import { addMember, createOrganization } from './support/organizations';
import { backdateStatus, createTicket, readTicket } from './support/tickets';
import Ticket from 'src/database/ticket.entity';
import TicketService from 'src/ticket/ticket.service';

/** What a sweep that changed nothing reports. */
const quietSweep = ['resolved → closed: 0', 'pending → closed: 0', 'closed → locked: 0'];

describe('the ticket timers', () => {
    let harness: IntegrationApp;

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

    /** The install: an admin, and the organization Acme with its admin and one member. */
    async function scene() {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await signedInCustomer(harness, 'owner@example.com');
        const acme = await createOrganization(owner.client, 'Acme');
        const member = await signedInCustomer(harness, 'member@example.com');

        await addMember(harness, member.account.id, acme, AccountRole.OrganizationMember);

        /** Opens a ticket for the member in `status`, which entered that status `days` days ago. */
        const ticketWith = async (subject: string, status: TicketStatus, days: number) => {
            const ticketID = await createTicket(admin, {
                organizationID: acme,
                requesterID: member.account.id,
                subject
            });

            if (status !== TicketStatus.Open) {
                await admin.patch(`/ticket/${ticketID}`, { status });
            }

            await backdateStatus(harness, ticketID, days);

            return ticketID;
        };

        return { admin, member, ticketWith };
    }

    /** Runs one sweep, the way the hourly job does. */
    const sweep = () => harness.app.get(TicketService).applyTimers();

    it('I14. closes resolved and pending tickets after 7 days and locks closed ones after 30, and only those', async () => {
        const { admin, member, ticketWith } = await scene();
        const resolvedOld = await ticketWith('Resolved old', TicketStatus.Resolved, 8);
        const resolvedAncient = await ticketWith('Resolved ancient', TicketStatus.Resolved, 40);
        const resolvedFresh = await ticketWith('Resolved fresh', TicketStatus.Resolved, 6);
        const pendingOld = await ticketWith('Pending old', TicketStatus.Pending, 8);
        const pendingFresh = await ticketWith('Pending fresh', TicketStatus.Pending, 6);
        const closedOld = await ticketWith('Closed old', TicketStatus.Closed, 31);
        const closedFresh = await ticketWith('Closed fresh', TicketStatus.Closed, 29);
        const openOld = await ticketWith('Open old', TicketStatus.Open, 100);
        const lockedOld = await ticketWith('Locked old', TicketStatus.Locked, 100);

        expect(await sweep()).toEqual(['resolved → closed: 2', 'pending → closed: 1', 'closed → locked: 1']);

        const statusOf = async (ticketID: string) => (await readTicket(admin, ticketID)).status;

        expect(await statusOf(resolvedOld)).toBe(TicketStatus.Closed);
        expect(await statusOf(resolvedAncient)).toBe(TicketStatus.Closed);
        expect(await statusOf(pendingOld)).toBe(TicketStatus.Closed);
        expect(await statusOf(closedOld)).toBe(TicketStatus.Locked);
        expect(await statusOf(resolvedFresh)).toBe(TicketStatus.Resolved);
        expect(await statusOf(pendingFresh)).toBe(TicketStatus.Pending);
        expect(await statusOf(closedFresh)).toBe(TicketStatus.Closed);
        expect(await statusOf(openOld)).toBe(TicketStatus.Open);
        expect(await statusOf(lockedOld)).toBe(TicketStatus.Locked);

        const systemEvents = async (ticketID: string, viewer = admin) =>
            (await readTicket(viewer, ticketID)).eventList.filter(
                ({ actor, type }: { actor: unknown; type: TicketEventType }) =>
                    type === TicketEventType.StatusChanged && actor === null
            );

        expect(await systemEvents(resolvedOld)).toMatchObject([{ fromValue: 'resolved', toValue: 'closed' }]);
        expect(await systemEvents(pendingOld)).toMatchObject([{ fromValue: 'pending', toValue: 'closed' }]);
        expect(await systemEvents(closedOld)).toMatchObject([{ fromValue: 'closed', toValue: 'locked' }]);
        expect(await systemEvents(resolvedAncient, member.client)).toHaveLength(1);

        for (const untouched of [resolvedFresh, pendingFresh, closedFresh, openOld, lockedOld]) {
            expect(await systemEvents(untouched)).toEqual([]);
        }

        const tickets = harness.app.get<Repository<Ticket>>(getRepositoryToken(Ticket));
        const restarted = await tickets.findOneByOrFail({ id: resolvedAncient });

        expect(Date.now() - restarted.statusChangedOn.getTime()).toBeLessThan(60 * 1000);

        const eventCount = (await readTicket(admin, resolvedAncient)).eventList.length;

        expect(await sweep()).toEqual(quietSweep);
        expect(await statusOf(resolvedAncient)).toBe(TicketStatus.Closed);
        expect((await readTicket(admin, resolvedAncient)).eventList).toHaveLength(eventCount);
    });

    it('I14. lets only one of two sweeps at once change a ticket, so none changes twice', async () => {
        const { admin, ticketWith } = await scene();
        const ticketIDs: string[] = [];

        for (let index = 0; index < 6; index += 1) {
            ticketIDs.push(await ticketWith(`Waiting ${index}`, TicketStatus.Resolved, 8));
        }

        const results = await Promise.all([sweep(), sweep()]);
        const didWork = results.filter((result) => result && result.some((line) => !line.endsWith(': 0')));
        const didNothing = results.filter((result) => !result || result.every((line) => line.endsWith(': 0')));

        expect(didWork).toEqual([['resolved → closed: 6', 'pending → closed: 0', 'closed → locked: 0']]);
        expect(didNothing).toHaveLength(1);

        for (const ticketID of ticketIDs) {
            const ticket = await readTicket(admin, ticketID);
            const closings = ticket.eventList.filter(
                ({ toValue, type }: { toValue: string; type: TicketEventType }) =>
                    type === TicketEventType.StatusChanged && toValue === 'closed'
            );

            expect(ticket.status).toBe(TicketStatus.Closed);
            expect(closings).toHaveLength(1);
        }
    });
});
