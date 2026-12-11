// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import { giveRole, RegisteredAccount, setupAdminAccount, signedInCustomer, testPassword } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { addMember, createOrganization } from './support/organizations';
import { createTicket, readTicket } from './support/tickets';

/** An ID nothing has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

describe('departments and tags', () => {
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

    /** The install, its admin, and an organization the admin can open tickets in. */
    async function scene() {
        const { account: adminAccount, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const organizationID = await createOrganization(admin, 'Acme');

        return { admin, adminAccount, organizationID };
    }

    /** A verified customer who is a member of an organization `admin` creates for it, with its signed-in client. */
    async function asMember(admin: Client, email: string) {
        const { account, client } = await signedInCustomer(harness, email);
        const organizationID = await createOrganization(admin, `Organization of ${email}`);

        await addMember(harness, account.id, organizationID, AccountRole.OrganizationMember);

        return { account, client };
    }

    /** A verified account that `admin` has given `role`, with a client signed in as it afterward. */
    async function withRole(admin: Client, email: string, role: AccountRole) {
        const { account } = await signedInCustomer(harness, email);

        await giveRole(admin, account.id, role);

        const client = harness.client();

        await client.post('/account/login', { email, password: testPassword });

        return { account, client };
    }

    /** Creates a department as `admin`.
     * @returns Its ID. */
    async function createDepartment(admin: Client, code: string, name: string): Promise<string> {
        const response = await admin.post('/department', { code, name });

        expect(response.status).toBe(201);

        return response.body.data.id;
    }

    /** Puts `account` in the department as `admin`. */
    async function addToDepartment(admin: Client, departmentID: string, account: RegisteredAccount) {
        const response = await admin.post(`/department/member/${departmentID}`, { accountID: account.id });

        expect(response.status).toBe(201);
    }

    it('H1. creates an active department with no members, and refuses a repeated or badly formed code', async () => {
        const { admin } = await scene();
        const created = await admin.post('/department', { code: 'it-support', name: 'IT Support' });

        expect(created.status).toBe(201);
        expect(created.body.data).toMatchObject({
            code: 'it-support',
            id: expect.any(String),
            isActive: true,
            name: 'IT Support'
        });

        const detail = await admin.get(`/department/${created.body.data.id}`);

        expect(detail.body.data.accountList).toEqual([]);
        expect((await admin.post('/department', { code: 'it-support', name: 'Another' })).status).toBe(409);
        expect((await admin.post('/department', { code: 'Not A Slug', name: 'Bad' })).status).toBe(400);
    });

    it('H2. lists every department with a member count for staff, and only active ones for anyone else', async () => {
        const { admin } = await scene();
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);
        const idle = await withRole(admin, 'idle@example.com', AccountRole.PlatformAgent);
        const member = await asMember(admin, 'member@example.com');
        const alpha = await createDepartment(admin, 'alpha', 'Alpha');
        const beta = await createDepartment(admin, 'beta', 'Beta');

        await addToDepartment(admin, alpha, agent.account);
        await addToDepartment(admin, alpha, idle.account);
        await addToDepartment(admin, beta, agent.account);
        await admin.patch(`/department/${beta}`, { isActive: false });

        const staff = await agent.client.get('/department');

        expect(staff.body.data.map(({ name }: { name: string }) => name)).toEqual(['Alpha', 'Beta']);
        expect(staff.body.data.map(({ memberCount }: { memberCount: number }) => memberCount)).toEqual([2, 1]);
        expect(staff.body.data.map(({ isActive }: { isActive: boolean }) => isActive)).toEqual([true, false]);

        const customer = await member.client.get('/department');

        expect(customer.body.data.map(({ name }: { name: string }) => name)).toEqual(['Alpha']);
        expect(customer.body.data[0]).not.toHaveProperty('memberCount');

        const mine = await agent.client.get('/department/mine');

        expect(mine.body.data).toEqual([{ code: 'alpha', id: alpha, name: 'Alpha' }]);
        expect((await idle.client.get('/department/mine')).body.data).toHaveLength(1);
        expect((await member.client.get('/department/mine')).status).toBe(403);
    });

    it('H3. adds platform staff to a department, and refuses anyone else, unknown ids and repeats', async () => {
        const { admin } = await scene();
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);
        const customer = await signedInCustomer(harness, 'customer@example.com');
        const departmentID = await createDepartment(admin, 'support', 'Support');
        const add = (accountID: string, id = departmentID) => admin.post(`/department/member/${id}`, { accountID });

        const added = await add(agent.account.id);

        expect(added.status).toBe(201);
        expect(added.body.data).toEqual({ status: 'success' });

        const detail = await admin.get(`/department/${departmentID}`);

        expect(detail.body.data.accountList).toEqual([
            {
                email: agent.account.email,
                firstName: 'Test',
                id: agent.account.id,
                lastName: 'Person',
                role: AccountRole.PlatformAgent
            }
        ]);

        const notStaff = await add(customer.account.id);

        expect(notStaff.status).toBe(400);
        expect(notStaff.body.message).toBe('Only platform admins and agents can belong to a department.');
        expect((await add(unknownID)).body.message).toBe('Account not found.');
        expect((await add(agent.account.id, unknownID)).body.message).toBe('Department not found.');

        const repeated = await add(agent.account.id);

        expect(repeated.status).toBe(409);
        expect(repeated.body.message).toBe('That account is already in this department.');
    });

    it('H4. unassigns a removed member from their active tickets in the department, and keeps finished ones', async () => {
        const { admin, adminAccount, organizationID } = await scene();
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);
        const departmentID = await createDepartment(admin, 'support', 'Support');

        await addToDepartment(admin, departmentID, agent.account);

        const ticket = (subject: string) =>
            createTicket(admin, {
                assignedAccountID: agent.account.id,
                departmentID,
                organizationID,
                requesterID: adminAccount.id,
                subject
            });
        const active = await ticket('Active');
        const finished = await ticket('Finished');

        expect((await admin.patch(`/ticket/${finished}`, { status: TicketStatus.Closed })).status).toBe(200);

        const removed = await admin.delete(`/department/member/${departmentID}`, { accountID: agent.account.id });

        expect(removed.status).toBe(200);
        expect(removed.body.data).toEqual({ status: 'success' });

        const afterActive = await readTicket(admin, active);
        const change = afterActive.eventList.find(
            ({ type }: { type: TicketEventType }) => type === TicketEventType.AccountChanged
        );

        expect(afterActive.assignedAccount).toBeNull();
        expect(change).toMatchObject({
            actor: { id: adminAccount.id },
            fromLabel: 'Test Person',
            fromValue: agent.account.id,
            toValue: null
        });
        expect((await readTicket(admin, finished)).assignedAccount).toMatchObject({ id: agent.account.id });
        expect((await admin.get(`/department/${departmentID}`)).body.data.accountList).toEqual([]);

        const again = await admin.delete(`/department/member/${departmentID}`, { accountID: agent.account.id });

        expect(again.status).toBe(404);
        expect(again.body.message).toBe('That account is not in this department.');
    });

    it('H5. releases the active tickets of a retired department, and lets finished ones keep it', async () => {
        const { admin, adminAccount, organizationID } = await scene();
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);
        const departmentID = await createDepartment(admin, 'support', 'Support');

        await addToDepartment(admin, departmentID, agent.account);

        const ticket = (subject: string) =>
            createTicket(admin, {
                assignedAccountID: agent.account.id,
                departmentID,
                organizationID,
                requesterID: adminAccount.id,
                subject
            });
        const active = await ticket('Active');
        const finished = await ticket('Finished');

        await admin.patch(`/ticket/${finished}`, { status: TicketStatus.Closed });

        const retired = await admin.patch(`/department/${departmentID}`, { isActive: false });

        expect(retired.status).toBe(200);
        expect(retired.body.data).toMatchObject({ id: departmentID, isActive: false });

        const released = await readTicket(admin, active);
        const types = released.eventList.map(({ type }: { type: TicketEventType }) => type);

        expect(released.assignedDepartment).toBeNull();
        expect(released.assignedAccount).toBeNull();
        expect(types).toEqual(
            expect.arrayContaining([TicketEventType.DepartmentArchived, TicketEventType.AccountChanged])
        );
        expect(
            released.eventList.find(
                ({ type }: { type: TicketEventType }) => type === TicketEventType.DepartmentArchived
            )
        ).toMatchObject({ fromLabel: 'Support', fromValue: departmentID, toValue: null });
        expect((await readTicket(admin, finished)).assignedDepartment).toMatchObject({ id: departmentID });
    });

    it('H6. creates, lists, reads and edits tags, with ticket counts, and refuses a repeated slug', async () => {
        const { admin, adminAccount, organizationID } = await scene();
        const created = await admin.post('/tag', { label: 'Needs parts', slug: 'needs-parts' });

        expect(created.status).toBe(201);
        expect(created.body.data).toMatchObject({ id: expect.any(String), label: 'Needs parts', slug: 'needs-parts' });
        expect((await admin.post('/tag', { label: 'Other', slug: 'needs-parts' })).status).toBe(409);
        expect((await admin.post('/tag', { label: 'Bad', slug: 'Not A Slug' })).status).toBe(400);

        const tagID = created.body.data.id;
        const other = await admin.post('/tag', { label: 'Accounting', slug: 'accounting' });

        await createTicket(admin, { organizationID, requesterID: adminAccount.id, tagIDList: [tagID] });

        const list = await admin.get('/tag');

        expect(list.body.data.map(({ label, ticketCount }: Record<string, unknown>) => [label, ticketCount])).toEqual([
            ['Accounting', 0],
            ['Needs parts', 1]
        ]);
        expect((await admin.get(`/tag/${tagID}`)).body.data).toMatchObject({ slug: 'needs-parts', ticketCount: 1 });

        const edited = await admin.patch(`/tag/${tagID}`, { id: other.body.data.id, label: 'Parts', slug: 'parts' });

        expect(edited.status).toBe(200);
        expect(edited.body.data).toMatchObject({ id: tagID, label: 'Parts', slug: 'parts' });
        expect((await admin.get(`/tag/${unknownID}`)).status).toBe(404);
        expect((await admin.patch(`/tag/${unknownID}`, { label: 'x' })).status).toBe(404);
    });

    it('H7. deletes a tag from every ticket while history keeps its slug', async () => {
        const { admin, adminAccount, organizationID } = await scene();
        const tag = await admin.post('/tag', { label: 'Urgent parts', slug: 'urgent-parts' });
        const ticketID = await createTicket(admin, {
            organizationID,
            requesterID: adminAccount.id,
            tagIDList: [tag.body.data.id]
        });

        expect((await readTicket(admin, ticketID)).tagList).toHaveLength(1);

        const deleted = await admin.delete(`/tag/${tag.body.data.id}`);

        expect(deleted.status).toBe(200);
        expect(deleted.body.data).toEqual({ status: 'success' });

        const after = await readTicket(admin, ticketID);

        expect(after.tagList).toEqual([]);
        expect(
            after.eventList.find(({ type }: { type: TicketEventType }) => type === TicketEventType.TagAdded)
        ).toMatchObject({ toValue: 'urgent-parts' });
        expect((await admin.delete(`/tag/${tag.body.data.id}`)).status).toBe(404);
    });

    it('H8. keeps department changes to the admin, tags to staff, and everything here from customers', async () => {
        const { admin } = await scene();
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);
        const customer = await asMember(admin, 'customer@example.com');
        const departmentID = await createDepartment(admin, 'support', 'Support');
        const tag = await admin.post('/tag', { label: 'Keep', slug: 'keep' });
        const tagID = tag.body.data.id;

        for (const client of [agent.client, customer.client]) {
            expect((await client.post('/department', { code: 'x', name: 'X' })).status).toBe(403);
            expect((await client.patch(`/department/${departmentID}`, { name: 'Y' })).status).toBe(403);
            expect(
                (await client.post(`/department/member/${departmentID}`, { accountID: agent.account.id })).status
            ).toBe(403);
            expect(
                (await client.delete(`/department/member/${departmentID}`, { accountID: agent.account.id })).status
            ).toBe(403);
        }

        expect((await agent.client.get(`/department/${departmentID}`)).status).toBe(200);
        expect((await customer.client.get(`/department/${departmentID}`)).status).toBe(403);
        expect((await agent.client.post('/tag', { label: 'By agent', slug: 'by-agent' })).status).toBe(201);
        expect((await agent.client.get('/tag')).status).toBe(200);

        expect((await customer.client.post('/tag', { label: 'No', slug: 'no' })).status).toBe(403);
        expect((await customer.client.get('/tag')).status).toBe(403);
        expect((await customer.client.get(`/tag/${tagID}`)).status).toBe(403);
        expect((await customer.client.patch(`/tag/${tagID}`, { label: 'No' })).status).toBe(403);
        expect((await customer.client.delete(`/tag/${tagID}`)).status).toBe(403);
    });
});
