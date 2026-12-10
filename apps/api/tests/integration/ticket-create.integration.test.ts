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

/** The subjects of the tickets in a list response, in the order the list gives them. */
function subjectsOf(response: { body: { data: { data: { subject: string }[] } } }): string[] {
    return response.body.data.data.map(({ subject }) => subject);
}

describe('creating and finding tickets', () => {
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

    /** The install: an admin and an agent, the organization Acme with its admin and two members, and the
     * organization Rival with its own admin. */
    async function scene() {
        const { account: adminAccount, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const agent = await accountWithRole(harness, admin, 'agent@example.com', AccountRole.PlatformAgent);
        const owner = await signedInCustomer(harness, 'owner@example.com');
        const acme = await createOrganization(owner.client, 'Acme');
        const member = await signedInCustomer(harness, 'member@example.com');
        const other = await signedInCustomer(harness, 'other@example.com');
        const rival = await signedInCustomer(harness, 'rival@example.com');
        const rivalOrganization = await createOrganization(rival.client, 'Rival');

        await addMember(harness, member.account.id, acme, AccountRole.OrganizationMember);
        await addMember(harness, other.account.id, acme, AccountRole.OrganizationMember);

        return { acme, admin, adminAccount, agent, member, other, owner, rival, rivalOrganization };
    }

    /** Creates a department that `agent` belongs to, as `admin`. */
    async function departmentWith(admin: Client, code: string, accountIDList: string[]): Promise<string> {
        const created = await admin.post('/department', { code, name: code });

        for (const accountID of accountIDList) {
            await admin.post(`/department/member/${created.body.data.id}`, { accountID });
        }

        return created.body.data.id;
    }

    it('I1. lets a customer open a ticket for themselves, and drops the staff-only fields they send', async () => {
        const { acme, admin, agent, member, other } = await scene();
        const tag = await admin.post('/tag', { label: 'Staff only', slug: 'staff-only' });
        const created = await member.client.post('/ticket', {
            assignedAccountID: agent.account.id,
            body: 'The printer is jammed.',
            organizationID: acme,
            priority: TicketPriority.High,
            requesterID: other.account.id,
            subject: 'Printer',
            tagIDList: [tag.body.data.id],
            type: TicketType.Bug
        });

        expect(created.status).toBe(201);
        expect(created.body.data).toMatchObject({
            assignedAccount: null,
            createdBy: { id: member.account.id },
            number: expect.any(Number),
            organization: { id: acme, name: 'Acme' },
            priority: TicketPriority.High,
            requester: { id: member.account.id },
            status: TicketStatus.Open,
            subject: 'Printer',
            type: TicketType.Bug
        });
        expect(created.body.data.messageList).toHaveLength(1);
        expect(created.body.data.messageList[0]).toMatchObject({ body: 'The printer is jammed.', isInternal: false });
        expect(created.body.data.eventList.map(({ type }: { type: TicketEventType }) => type)).toEqual([
            TicketEventType.Created
        ]);
        expect((await readTicket(admin, created.body.data.id)).tagList).toEqual([]);
    });

    it('I2. refuses a customer who is not in the organization, and a person with no role', async () => {
        const { acme, rival } = await scene();
        const roleless = await signedInCustomer(harness, 'roleless@example.com');
        const fields = { body: 'Hello', organizationID: acme, subject: 'Hello' };
        const outsider = await rival.client.post('/ticket', fields);

        expect(outsider.status).toBe(404);
        expect(outsider.body.message).toBe('Organization not found.');
        expect((await roleless.client.post('/ticket', fields)).status).toBe(403);
        expect((await rival.client.post('/ticket', { ...fields, organizationID: unknownID })).status).toBe(404);
    });

    it('I3. lets staff open a ticket for a requester with an assignee and tags, and refuses what does not fit', async () => {
        const { acme, admin, adminAccount, agent, member, rival, rivalOrganization } = await scene();
        const department = await departmentWith(admin, 'support', [agent.account.id]);
        const first = await admin.post('/tag', { label: 'First', slug: 'first' });
        const second = await admin.post('/tag', { label: 'Second', slug: 'second' });
        const ticketID = await createTicket(admin, {
            assignedAccountID: agent.account.id,
            departmentID: department,
            organizationID: acme,
            priority: TicketPriority.Urgent,
            requesterID: member.account.id,
            tagIDList: [first.body.data.id, second.body.data.id],
            type: TicketType.Incident
        });
        const ticket = await readTicket(admin, ticketID);

        expect(ticket).toMatchObject({
            assignedAccount: { id: agent.account.id },
            assignedDepartment: { code: 'support', id: department },
            createdBy: { id: adminAccount.id },
            priority: TicketPriority.Urgent,
            requester: { id: member.account.id },
            type: TicketType.Incident
        });
        expect(ticket.tagList.map(({ slug }: { slug: string }) => slug).sort()).toEqual(['first', 'second']);
        expect(
            ticket.eventList
                .filter(({ type }: { type: TicketEventType }) => type === TicketEventType.TagAdded)
                .map(({ toValue }: { toValue: string }) => toValue)
                .sort()
        ).toEqual(['first', 'second']);

        const post = (fields: Record<string, unknown>) =>
            admin.post('/ticket', { body: 'Body', organizationID: acme, subject: 'Subject', ...fields });
        const none = await post({});

        expect(none.status).toBe(400);
        expect(none.body.message).toBe('Staff must name the requester.');
        expect((await post({ requesterID: adminAccount.id })).status).toBe(201);

        const outside = await post({ requesterID: rival.account.id });

        expect(outside.status).toBe(400);
        expect(outside.body.message).toBe("The requester must belong to the ticket's organization.");

        const elsewhere = await admin.post('/ticket', {
            body: 'Body',
            organizationID: rivalOrganization,
            requesterID: member.account.id,
            subject: 'Subject'
        });

        expect(elsewhere.status).toBe(400);

        const other = await departmentWith(admin, 'other', []);
        const unpaired = await post({
            assignedAccountID: agent.account.id,
            departmentID: other,
            requesterID: adminAccount.id
        });

        expect(unpaired.status).toBe(400);
        expect(unpaired.body.message).toBe("The assignee must belong to the ticket's department.");

        const customerAssignee = await post({ assignedAccountID: member.account.id, requesterID: adminAccount.id });

        expect(customerAssignee.status).toBe(400);
        expect(customerAssignee.body.message).toBe('Tickets can only be assigned to platform admins and agents.');

        await admin.patch(`/department/${other}`, { isActive: false });

        const retired = await post({ departmentID: other, requesterID: adminAccount.id });

        expect(retired.status).toBe(400);
        expect(retired.body.message).toBe('That department has been retired.');
        expect((await post({ requesterID: adminAccount.id, tagIDList: [unknownID] })).status).toBe(404);
    });

    it('I4. shows each person only the tickets their role allows', async () => {
        const { acme, admin, adminAccount, agent, member, other, owner, rival, rivalOrganization } = await scene();
        const mine = await createTicket(member.client, { organizationID: acme, subject: 'Mine' });
        const theirs = await createTicket(other.client, { organizationID: acme, subject: 'Theirs' });
        const elsewhere = await createTicket(rival.client, { organizationID: rivalOrganization, subject: 'Elsewhere' });

        await createTicket(admin, { organizationID: acme, requesterID: adminAccount.id, subject: 'Staff' });

        const list = async (client: Client) => subjectsOf(await client.get('/ticket')).sort();

        expect(await list(admin)).toEqual(['Elsewhere', 'Mine', 'Staff', 'Theirs']);
        expect(await list(agent.client)).toEqual(['Elsewhere', 'Mine', 'Staff', 'Theirs']);
        expect(await list(owner.client)).toEqual(['Mine', 'Staff', 'Theirs']);
        expect(await list(member.client)).toEqual(['Mine']);
        expect(await list(other.client)).toEqual(['Theirs']);
        expect(await list(rival.client)).toEqual(['Elsewhere']);

        expect((await owner.client.get(`/ticket/${theirs}`)).status).toBe(200);
        expect((await member.client.get(`/ticket/${mine}`)).status).toBe(200);

        const notYours = await member.client.get(`/ticket/${theirs}`);

        expect(notYours.status).toBe(404);
        expect(notYours.body.message).toBe('Ticket not found.');
        expect((await rival.client.get(`/ticket/${mine}`)).status).toBe(404);
        expect((await owner.client.get(`/ticket/${elsewhere}`)).status).toBe(404);
        expect((await admin.get(`/ticket/${elsewhere}`)).status).toBe(200);
        expect((await admin.get(`/ticket/${unknownID}`)).status).toBe(404);
        expect((await admin.get('/ticket/not-an-id')).status).toBe(400);
    });

    it('I5. filters, searches and pages the list, newest activity first', async () => {
        const { acme, admin, agent, member, other, rival, rivalOrganization } = await scene();
        const lone = await accountWithRole(harness, admin, 'lone@example.com', AccountRole.PlatformAgent);
        const department = await departmentWith(admin, 'support', [agent.account.id]);
        const tag = await admin.post('/tag', { label: 'Parts', slug: 'parts' });
        const tagID = tag.body.data.id;
        const printer = await createTicket(admin, {
            assignedAccountID: agent.account.id,
            departmentID: department,
            organizationID: acme,
            priority: TicketPriority.High,
            requesterID: member.account.id,
            subject: 'Printer jammed',
            tagIDList: [tagID],
            type: TicketType.Bug
        });

        await createTicket(admin, {
            organizationID: acme,
            priority: TicketPriority.Low,
            requesterID: other.account.id,
            subject: 'Password help',
            type: TicketType.Question
        });

        const invoice = await createTicket(rival.client, {
            organizationID: rivalOrganization,
            subject: 'Invoice question'
        });

        await admin.patch(`/ticket/${invoice}`, { status: TicketStatus.Closed });
        await createTicket(member.client, { organizationID: acme, subject: 'Wifi down' });

        const subjects = async (query: string, client: Client = admin) =>
            subjectsOf(await client.get(`/ticket?${query}`));

        expect(await subjects('')).toEqual(['Wifi down', 'Invoice question', 'Password help', 'Printer jammed']);
        expect(await subjects('status=closed')).toEqual(['Invoice question']);
        expect(await subjects('status=active')).toEqual(['Wifi down', 'Password help', 'Printer jammed']);
        expect(await subjects('priority=high')).toEqual(['Printer jammed']);
        expect(await subjects('type=question')).toEqual(['Password help']);
        expect(await subjects(`organizationID=${rivalOrganization}`)).toEqual(['Invoice question']);
        expect(await subjects(`requesterID=${other.account.id}`)).toEqual(['Password help']);
        expect(await subjects(`departmentID=${department}`)).toEqual(['Printer jammed']);
        expect(await subjects('assignee=unassigned')).toEqual(['Wifi down', 'Invoice question', 'Password help']);
        expect(await subjects(`assignee=${agent.account.id}`)).toEqual(['Printer jammed']);
        expect(await subjects('assignee=mine', agent.client)).toEqual(['Printer jammed']);
        expect(await subjects('departmentID=mine', agent.client)).toEqual(['Printer jammed']);
        expect(await subjects(`tagID=${tagID}`)).toEqual(['Printer jammed']);
        expect(await subjects('search=PRINTER')).toEqual(['Printer jammed']);

        const empty = await lone.client.get('/ticket?departmentID=mine');

        expect(empty.body.data).toEqual({ data: [], limit: 25, page: 1, total: 0 });
        expect(await subjects(`tagID=${tagID}`, member.client)).toEqual(['Wifi down', 'Printer jammed']);

        const number = (await readTicket(admin, printer)).number;

        expect(await subjects(`search=%23${number}`)).toEqual(['Printer jammed']);
        expect(await subjects(`search=${number}`)).toEqual(['Printer jammed']);

        await admin.patch(`/ticket/${printer}`, { priority: TicketPriority.Urgent });

        expect((await subjectsOf(await admin.get('/ticket')))[0]).toBe('Printer jammed');

        const second = await admin.get('/ticket?limit=2&page=2');

        expect(second.body.data).toMatchObject({ limit: 2, page: 2, total: 4 });
        expect(second.body.data.data).toHaveLength(2);
        expect((await admin.get('/ticket?limit=500')).body.data.limit).toBe(100);
        expect((await admin.get('/ticket?departmentID=nope')).body.message).toBe(
            'departmentID must be mine or a department ID.'
        );
        expect((await admin.get('/ticket?assignee=nope')).body.message).toBe(
            'assignee must be unassigned, mine or an account ID.'
        );
    });

    it('I6. matches each status filter to the right statuses, with active meaning everything not finished', async () => {
        const { acme, admin, adminAccount } = await scene();
        const statuses = Object.values(TicketStatus);

        for (const status of statuses) {
            const ticketID = await createTicket(admin, {
                organizationID: acme,
                requesterID: adminAccount.id,
                subject: status
            });

            if (status !== TicketStatus.Open) {
                expect((await admin.patch(`/ticket/${ticketID}`, { status })).status).toBe(200);
            }
        }

        for (const status of statuses) {
            expect(subjectsOf(await admin.get(`/ticket?status=${status}`))).toEqual([status]);
        }

        expect(subjectsOf(await admin.get('/ticket?status=active')).sort()).toEqual(
            statuses.filter((status) => status !== TicketStatus.Closed && status !== TicketStatus.Locked).sort()
        );
        expect((await admin.get('/ticket?status=bogus')).status).toBe(400);
    });
});
