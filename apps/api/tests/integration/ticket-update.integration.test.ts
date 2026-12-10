// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import { accountWithRole, setupAdminAccount, signedInCustomer } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { addMember, createOrganization } from './support/organizations';
import { createTicket, readTicket } from './support/tickets';

/** An ID nothing has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

/** The types of the events on `ticket`, sorted, because events saved together share one timestamp. */
function eventTypesOf(ticket: { eventList: { type: TicketEventType }[] }): TicketEventType[] {
    return ticket.eventList.map(({ type }) => type).sort();
}

/** The events of `type` on `ticket`. */
function eventsOf(ticket: { eventList: { type: TicketEventType }[] }, type: TicketEventType) {
    return ticket.eventList.filter((event) => event.type === type);
}

describe('updating and reading a ticket', () => {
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

    /** The install: an admin and an agent, the organization Acme with its admin and two members. */
    async function scene() {
        const { account: adminAccount, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const agent = await accountWithRole(harness, admin, 'agent@example.com', AccountRole.PlatformAgent);
        const owner = await signedInCustomer(harness, 'owner@example.com');
        const acme = await createOrganization(owner.client, 'Acme');
        const member = await signedInCustomer(harness, 'member@example.com');
        const other = await signedInCustomer(harness, 'other@example.com');

        await addMember(harness, member.account.id, acme, AccountRole.OrganizationMember);
        await addMember(harness, other.account.id, acme, AccountRole.OrganizationMember);

        return { acme, admin, adminAccount, agent, member, other, owner };
    }

    /** Creates a department as `admin` and puts the accounts in `accountIDList` in it. */
    async function departmentWith(admin: Client, code: string, accountIDList: string[]): Promise<string> {
        const created = await admin.post('/department', { code, name: code });

        for (const accountID of accountIDList) {
            await admin.post(`/department/member/${created.body.data.id}`, { accountID });
        }

        return created.body.data.id;
    }

    it('I7. lets a customer change the priority, close and reopen, and drops everything else they send', async () => {
        const { acme, admin, agent, member, other, owner } = await scene();
        const department = await departmentWith(admin, 'support', [agent.account.id]);
        const tag = await admin.post('/tag', { label: 'Staff only', slug: 'staff-only' });
        const ticketID = await createTicket(member.client, { organizationID: acme, subject: 'Printer' });
        const before = await readTicket(member.client, ticketID);
        const nextPriority = Object.values(TicketPriority).find((priority) => priority !== before.priority);
        const nextType = Object.values(TicketType).find((type) => type !== before.type);
        const updated = await member.client.patch(`/ticket/${ticketID}`, {
            assignedAccountID: agent.account.id,
            departmentID: department,
            priority: nextPriority,
            tagIDList: [tag.body.data.id],
            type: nextType
        });

        expect(updated.status).toBe(200);
        expect(updated.body.data).toMatchObject({
            assignedAccount: null,
            assignedDepartment: null,
            priority: nextPriority,
            status: TicketStatus.Open,
            type: before.type
        });
        expect(eventTypesOf(updated.body.data)).toEqual(
            [TicketEventType.Created, TicketEventType.PriorityChanged].sort()
        );
        expect(eventsOf(updated.body.data, TicketEventType.PriorityChanged)[0]).toMatchObject({
            actor: { id: member.account.id },
            fromValue: before.priority,
            toValue: nextPriority
        });
        expect((await readTicket(admin, ticketID)).tagList).toEqual([]);

        const same = await member.client.patch(`/ticket/${ticketID}`, { priority: nextPriority });

        expect(same.status).toBe(200);
        expect(eventsOf(same.body.data, TicketEventType.PriorityChanged)).toHaveLength(1);

        const closed = await member.client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Closed });

        expect(closed.status).toBe(200);
        expect(closed.body.data.status).toBe(TicketStatus.Closed);
        expect(eventsOf(closed.body.data, TicketEventType.StatusChanged)[0]).toMatchObject({
            fromValue: TicketStatus.Open,
            toValue: TicketStatus.Closed
        });

        const reopened = await member.client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Open });

        expect(reopened.status).toBe(200);
        expect(reopened.body.data.status).toBe(TicketStatus.Open);
        expect(eventsOf(reopened.body.data, TicketEventType.StatusChanged)).toHaveLength(2);

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Resolved });

        expect((await member.client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Open })).body.data.status).toBe(
            TicketStatus.Open
        );
        expect((await owner.client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Closed })).status).toBe(200);
        expect((await other.client.patch(`/ticket/${ticketID}`, { priority: nextPriority })).status).toBe(404);
    });

    it('I7. (refusals) refuses a customer any other status, a locked ticket and a bad value', async () => {
        const { acme, admin, member } = await scene();
        const ticketID = await createTicket(member.client, { organizationID: acme });

        for (const status of [TicketStatus.Pending, TicketStatus.Resolved, TicketStatus.Locked, TicketStatus.Open]) {
            const refused = await member.client.patch(`/ticket/${ticketID}`, { status });

            expect(refused.status).toBe(403);
            expect(refused.body.message).toBe('Customers can only close or reopen a ticket.');
        }

        expect((await member.client.patch(`/ticket/${ticketID}`, { priority: 'bogus' })).status).toBe(400);
        expect((await member.client.patch(`/ticket/${ticketID}`, { status: 'bogus' })).status).toBe(400);
        expect((await readTicket(admin, ticketID)).status).toBe(TicketStatus.Open);

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Locked });

        const locked = await member.client.patch(`/ticket/${ticketID}`, { priority: TicketPriority.Urgent });

        expect(locked.status).toBe(409);
        expect(locked.body.message).toBe('This ticket is locked. Please open a new ticket.');
        expect((await member.client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Open })).status).toBe(409);
        expect((await readTicket(admin, ticketID)).status).toBe(TicketStatus.Locked);
    });

    it('I8. lets staff change anything, replace the tags, clear links and unlock, and refuses what does not fit', async () => {
        const { acme, admin, adminAccount, agent, member } = await scene();
        const department = await departmentWith(admin, 'support', [agent.account.id]);
        const first = (await admin.post('/tag', { label: 'First', slug: 'first' })).body.data.id;
        const second = (await admin.post('/tag', { label: 'Second', slug: 'second' })).body.data.id;
        const ticketID = await createTicket(admin, { organizationID: acme, requesterID: member.account.id });
        const before = await readTicket(admin, ticketID);
        const updated = await admin.patch(`/ticket/${ticketID}`, {
            assignedAccountID: agent.account.id,
            departmentID: department,
            priority: TicketPriority.Urgent,
            status: TicketStatus.Pending,
            tagIDList: [first, second],
            type: TicketType.Incident
        });

        expect(updated.status).toBe(200);
        expect(updated.body.data).toMatchObject({
            assignedAccount: { id: agent.account.id },
            assignedDepartment: { id: department },
            priority: TicketPriority.Urgent,
            status: TicketStatus.Pending,
            type: TicketType.Incident
        });
        expect(updated.body.data.tagList.map(({ slug }: { slug: string }) => slug).sort()).toEqual(['first', 'second']);
        expect(eventTypesOf(updated.body.data)).toEqual(
            [
                TicketEventType.AccountChanged,
                TicketEventType.Created,
                TicketEventType.DepartmentChanged,
                TicketEventType.PriorityChanged,
                TicketEventType.StatusChanged,
                TicketEventType.TagAdded,
                TicketEventType.TagAdded,
                TicketEventType.TypeChanged
            ].sort()
        );
        expect(eventsOf(updated.body.data, TicketEventType.StatusChanged)[0]).toMatchObject({
            actor: { id: adminAccount.id },
            fromValue: before.status,
            toValue: TicketStatus.Pending
        });

        const swapped = await admin.patch(`/ticket/${ticketID}`, { tagIDList: [second] });

        expect(swapped.body.data.tagList.map(({ slug }: { slug: string }) => slug)).toEqual(['second']);
        expect(eventsOf(swapped.body.data, TicketEventType.TagRemoved)[0]).toMatchObject({ fromValue: 'first' });

        const emptied = await admin.patch(`/ticket/${ticketID}`, { tagIDList: [] });

        expect(emptied.body.data.tagList).toEqual([]);

        const unchanged = await admin.patch(`/ticket/${ticketID}`, { priority: TicketPriority.Urgent });

        expect(unchanged.body.data.eventList).toHaveLength(emptied.body.data.eventList.length);

        const cleared = await admin.patch(`/ticket/${ticketID}`, { assignedAccountID: null, departmentID: null });

        expect(cleared.status).toBe(200);
        expect(cleared.body.data).toMatchObject({ assignedAccount: null, assignedDepartment: null });
        expect((await agent.client.patch(`/ticket/${ticketID}`, { priority: TicketPriority.Low })).status).toBe(200);

        const patch = (fields: Record<string, unknown>) => admin.patch(`/ticket/${ticketID}`, fields);
        const elsewhere = await departmentWith(admin, 'elsewhere', []);
        const unpaired = await patch({ assignedAccountID: agent.account.id, departmentID: elsewhere });

        expect(unpaired.status).toBe(400);
        expect(unpaired.body.message).toBe("The assignee must belong to the ticket's department.");

        const customerAssignee = await patch({ assignedAccountID: member.account.id });

        expect(customerAssignee.status).toBe(400);
        expect(customerAssignee.body.message).toBe('Tickets can only be assigned to platform admins and agents.');
        expect((await patch({ assignedAccountID: unknownID })).status).toBe(404);
        expect((await patch({ departmentID: unknownID })).status).toBe(404);
        expect((await patch({ tagIDList: [unknownID] })).status).toBe(404);
        expect((await patch({ priority: 'bogus' })).status).toBe(400);
        expect((await patch({ tagIDList: ['nope'] })).status).toBe(400);

        await patch({ departmentID: department });
        await patch({ assignedAccountID: agent.account.id });

        const pairBroken = await patch({ departmentID: elsewhere });

        expect(pairBroken.status).toBe(400);
        expect(pairBroken.body.message).toBe("The assignee must belong to the ticket's department.");

        await admin.patch(`/department/${elsewhere}`, { isActive: false });

        const retired = await patch({ departmentID: elsewhere });

        expect(retired.status).toBe(400);
        expect(retired.body.message).toBe('That department has been retired.');
        expect((await readTicket(admin, ticketID)).assignedDepartment).toMatchObject({ id: department });
        expect((await admin.patch(`/ticket/${unknownID}`, { priority: TicketPriority.Low })).status).toBe(404);

        await patch({ status: TicketStatus.Locked });

        expect((await patch({ status: TicketStatus.Open })).body.data.status).toBe(TicketStatus.Open);
    });

    it('I9. clears a retired department and an assignee who is no longer valid when a finished ticket is reopened', async () => {
        const { acme, admin, agent, member } = await scene();
        const assigned = async (departmentID: string, subject: string) =>
            createTicket(admin, {
                assignedAccountID: agent.account.id,
                departmentID,
                organizationID: acme,
                requesterID: member.account.id,
                subject
            });

        const retiring = await departmentWith(admin, 'retiring', [agent.account.id]);
        const retired = await assigned(retiring, 'Retired');

        await admin.patch(`/ticket/${retired}`, { status: TicketStatus.Closed });
        await admin.patch(`/department/${retiring}`, { isActive: false });

        const stillThere = await readTicket(admin, retired);

        expect(stillThere).toMatchObject({
            assignedAccount: { id: agent.account.id },
            assignedDepartment: { id: retiring }
        });

        const reopenedRetired = await member.client.patch(`/ticket/${retired}`, { status: TicketStatus.Open });

        expect(reopenedRetired.status).toBe(200);
        expect(reopenedRetired.body.data).toMatchObject({
            assignedAccount: null,
            assignedDepartment: null,
            status: TicketStatus.Open
        });
        expect(eventsOf(reopenedRetired.body.data, TicketEventType.DepartmentArchived)[0]).toMatchObject({
            actor: { id: member.account.id },
            fromLabel: 'retiring',
            fromValue: retiring,
            toValue: null
        });
        expect(eventsOf(reopenedRetired.body.data, TicketEventType.AccountChanged)).toHaveLength(1);

        const leaving = await departmentWith(admin, 'leaving', [agent.account.id]);
        const left = await assigned(leaving, 'Left');

        await admin.patch(`/ticket/${left}`, { status: TicketStatus.Closed });
        await admin.delete(`/department/member/${leaving}`, { accountID: agent.account.id });

        const reopenedLeft = await member.client.patch(`/ticket/${left}`, { status: TicketStatus.Open });

        expect(reopenedLeft.body.data).toMatchObject({ assignedAccount: null, assignedDepartment: { id: leaving } });
        expect(eventsOf(reopenedLeft.body.data, TicketEventType.DepartmentArchived)).toHaveLength(0);

        const staying = await departmentWith(admin, 'staying', [agent.account.id]);
        const stayed = await assigned(staying, 'Stayed');

        await admin.patch(`/ticket/${stayed}`, { status: TicketStatus.Closed });

        const reopenedStayed = await member.client.patch(`/ticket/${stayed}`, { status: TicketStatus.Open });

        expect(reopenedStayed.body.data).toMatchObject({
            assignedAccount: { id: agent.account.id },
            assignedDepartment: { id: staying }
        });
        expect(eventsOf(reopenedStayed.body.data, TicketEventType.AccountChanged)).toHaveLength(0);

        const locking = await departmentWith(admin, 'locking', [agent.account.id]);
        const locked = await assigned(locking, 'Locked');

        await admin.patch(`/ticket/${locked}`, { status: TicketStatus.Closed });
        await admin.patch(`/department/${locking}`, { isActive: false });

        const stillLinked = await admin.patch(`/ticket/${locked}`, { status: TicketStatus.Locked });

        expect(stillLinked.body.data).toMatchObject({
            assignedAccount: { id: agent.account.id },
            assignedDepartment: { id: locking }
        });

        const unlocked = await admin.patch(`/ticket/${locked}`, { status: TicketStatus.Open });

        expect(unlocked.body.data).toMatchObject({ assignedAccount: null, assignedDepartment: null });
        expect(eventsOf(unlocked.body.data, TicketEventType.DepartmentArchived)).toHaveLength(1);
    });

    it('I10. shows a ticket with its messages and events oldest first, and hides staff-only parts from customers', async () => {
        const { acme, admin, adminAccount, agent, member, other } = await scene();
        const department = await departmentWith(admin, 'support', [agent.account.id]);
        const tag = await admin.post('/tag', { label: 'Parts', slug: 'parts' });
        const ticketID = await createTicket(admin, {
            body: 'First message',
            organizationID: acme,
            requesterID: member.account.id,
            tagIDList: [tag.body.data.id]
        });

        await admin.patch(`/ticket/${ticketID}`, { assignedAccountID: agent.account.id, departmentID: department });
        await admin.post(`/ticket/message/${ticketID}`, { body: 'Internal note', isInternal: 'true' });
        await agent.client.post(`/ticket/message/${ticketID}`, { body: 'Public reply' });
        await member.client.post(`/ticket/message/${ticketID}`, { body: 'Customer reply' });

        const staff = await readTicket(admin, ticketID);

        expect(staff.messageList.map(({ body }: { body: string }) => body)).toEqual([
            'First message',
            'Internal note',
            'Public reply',
            'Customer reply'
        ]);
        expect(staff.messageList.map(({ isInternal }: { isInternal: boolean }) => isInternal)).toEqual([
            false,
            true,
            false,
            false
        ]);
        expect(staff.messageList[1]).toMatchObject({ attachmentList: [], author: { id: adminAccount.id } });
        expect(staff.messageList[2].author).toMatchObject({ id: agent.account.id });
        expect(staff.tagList.map(({ slug }: { slug: string }) => slug)).toEqual(['parts']);

        const times = staff.eventList.map(({ createdOn }: { createdOn: string }) => Date.parse(createdOn));

        expect(times).toEqual([...times].sort((a, b) => a - b));

        /** The ticket's first events are saved together and share one timestamp, so their order isn't fixed. */
        const earliest = staff.eventList.filter(
            ({ createdOn }: { createdOn: string }) => Date.parse(createdOn) === times[0]
        );

        expect(eventTypesOf({ eventList: earliest })).toContain(TicketEventType.Created);
        expect(eventsOf(staff, TicketEventType.TagAdded)).toHaveLength(1);
        expect(eventsOf(staff, TicketEventType.AccountChanged)[0]).toMatchObject({
            actor: { id: adminAccount.id },
            fromLabel: null,
            toLabel: 'Test Person',
            toValue: agent.account.id
        });
        expect(eventsOf(staff, TicketEventType.DepartmentChanged)[0]).toMatchObject({
            fromLabel: null,
            toLabel: 'support',
            toValue: department
        });

        const customer = await readTicket(member.client, ticketID);

        expect(customer.messageList.map(({ body }: { body: string }) => body)).toEqual([
            'First message',
            'Public reply',
            'Customer reply'
        ]);
        expect(customer.tagList ?? []).toEqual([]);
        expect(eventsOf(customer, TicketEventType.TagAdded)).toHaveLength(0);
        expect(eventsOf(customer, TicketEventType.AccountChanged)).toHaveLength(1);
        expect(customer.eventList.length).toBe(staff.eventList.length - 1);
        expect((await other.client.get(`/ticket/${ticketID}`)).status).toBe(404);
    });
});
