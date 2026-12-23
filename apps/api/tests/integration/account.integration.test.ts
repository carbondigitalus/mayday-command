// NPM Modules
import { DataSource, Not } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import {
    accountRepository,
    giveRole,
    RegisteredAccount,
    registerAccount,
    setupAdminAccount,
    testPassword,
    verifyAccount
} from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { addMember, createOrganization } from './support/organizations';
import AuditEvent from 'src/database/audit-event.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';

/** An ID no account has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

describe('accounts and roles', () => {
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

    /** An account that has registered and verified its email, and so holds no role yet. */
    async function customer(email: string): Promise<RegisteredAccount> {
        const account = await registerAccount(harness, email);

        await verifyAccount(harness, account);

        return account;
    }

    /** Every audit event about `accountID` apart from role changes, which the setup of a signed-in agent records,
     * oldest first. */
    function eventsAbout(accountID: string) {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { affectedAccountId: accountID, type: Not(AuditEventType.AccountRoleChanged) }
            });
    }

    /** The role-change events written for `accountID`, oldest first. */
    function roleChangesAbout(accountID: string) {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { affectedAccountId: accountID, type: AuditEventType.AccountRoleChanged }
            });
    }

    /** A client signed in as `email` with the shared password. */
    async function signedIn(email: string): Promise<Client> {
        const client = harness.client();

        await client.post('/account/login', { email, password: testPassword });

        return client;
    }

    /** A verified account that `admin` has given `role`, with a client signed in as it. */
    async function withRole(admin: Client, email: string, role: AccountRole) {
        const account = await customer(email);

        await giveRole(admin, account.id, role);

        return { account, client: await signedIn(email) };
    }

    it('E1. changes only the signed-in account name, whatever else the request names', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const mine = await customer('mine@example.com');
        const theirs = await customer('theirs@example.com');
        const client = await signedIn(mine.email);
        const updated = await client.patch('/account/update', {
            email: 'hijack@example.com',
            firstName: 'Changed',
            id: theirs.id,
            lastName: 'Name'
        });

        expect(updated.status).toBe(200);
        expect(updated.body.data).toMatchObject({ email: mine.email, firstName: 'Changed', lastName: 'Name' });

        const own = await admin.get(`/account/admin/${mine.id}`);
        const other = await admin.get(`/account/admin/${theirs.id}`);

        expect(own.body.data).toMatchObject({ email: mine.email, firstName: 'Changed', lastName: 'Name' });
        expect(other.body.data).toMatchObject({ email: theirs.email, firstName: 'Test', lastName: 'Person' });
    });

    it('E2. searches and reads accounts for an admin only', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const alice = await customer('alice.search@example.com');
        const bob = await customer('bob.search@example.com');
        const dave = await customer('dave.search@example.com');
        const carol = await withRole(admin, 'carol.search@example.com', AccountRole.PlatformAgent);

        await accountRepository(harness).update({ email: alice.email }, { firstName: 'Alice', lastName: 'Smith' });
        await accountRepository(harness).update({ email: bob.email }, { firstName: 'Bob', lastName: 'Jones' });
        await accountRepository(harness).update({ email: dave.email }, { isActive: false });

        const search = async (query: string) => (await admin.get(`/account/admin?${query}`)).body.data;
        const emails = (page: { data: { email: string }[] }) => page.data.map(({ email }) => email).sort();

        expect(emails(await search('search=ALICE'))).toEqual([alice.email]);
        expect(emails(await search('search=jones'))).toEqual([bob.email]);
        expect((await search('search=example.com')).total).toBe(5);
        expect(emails(await search('isPlatformStaff=true'))).toEqual([carol.account.email, 'root@example.com']);
        expect(emails(await search('isActive=false'))).toEqual([dave.email]);
        expect((await search('isActive=true&search=example')).total).toBe(4);
        expect(await search('limit=2&page=2')).toMatchObject({ limit: 2, page: 2, total: 5 });
        expect((await search('limit=2&page=2')).data).toHaveLength(2);

        const detail = await admin.get(`/account/admin/${alice.id}`);

        expect(detail.status).toBe(200);
        expect(detail.body.data).toMatchObject({ email: alice.email, id: alice.id, membershipList: [] });

        const customerClient = await signedIn(alice.email);

        for (const client of [customerClient, carol.client]) {
            expect((await client.get('/account/admin')).status).toBe(403);
            expect((await client.get(`/account/admin/${alice.id}`)).status).toBe(403);
        }
    });

    it('E3. lets an admin deactivate and reactivate an account, and no one else', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const other = await customer('other@example.com');
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);

        for (const client of [await signedIn(other.email), agent.client]) {
            expect((await client.patch(`/account/admin/${target.id}/deactivate`)).status).toBe(403);
            expect((await client.patch(`/account/admin/${target.id}/activate`)).status).toBe(403);
        }

        expect((await signedIn(target.email)).isSignedIn).toBe(true);

        const deactivated = await admin.patch(`/account/admin/${target.id}/deactivate`);

        expect(deactivated.status).toBe(200);

        const refused = await harness.client().post('/account/login', { email: target.email, password: testPassword });

        expect(refused.status).toBe(403);
        expect(refused.body.message).toBe('Account is deactivated.');

        expect((await admin.patch(`/account/admin/${target.id}/activate`)).status).toBe(200);
        expect((await signedIn(target.email)).isSignedIn).toBe(true);
        expect((await admin.patch(`/account/admin/${unknownID}/deactivate`)).status).toBe(404);
    });

    it('E7. records a deactivation with who did it, and keeps it apart from the organization removal', async () => {
        const { account: root, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const organizationID = await createOrganization(admin, 'Crew');
        const before = Date.now();

        await addMember(harness, target.id, organizationID, AccountRole.OrganizationMember);

        expect((await admin.patch(`/account/admin/${target.id}/deactivate`)).status).toBe(200);

        const [deactivation] = await eventsAbout(target.id);

        expect(await eventsAbout(target.id)).toEqual([
            {
                actorId: root.id,
                affectedAccountId: target.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: {},
                organizationId: null,
                type: AuditEventType.AccountDeactivated
            }
        ]);
        expect(deactivation.createdOn.getTime()).toBeGreaterThanOrEqual(before - 1000);

        const members = await admin.get(`/organization/${organizationID}/member`);

        expect(members.body.data.map(({ id }: { id: string }) => id)).toEqual([target.id]);

        expect((await admin.delete(`/organization/${organizationID}/member/${target.id}`)).status).toBe(200);

        const events = await eventsAbout(target.id);

        expect(events.map(({ type }) => type)).toEqual([
            AuditEventType.AccountDeactivated,
            AuditEventType.OrganizationMembershipRemoved
        ]);
        expect(events[0]).toEqual(deactivation);
        expect(events[1]).toMatchObject({ actorId: root.id, organizationId: organizationID });
    });

    it('E8. records staff who deactivate themselves as both the actor and the account', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);

        expect((await agent.client.delete('/account/deactivate')).status).toBe(200);
        expect(await eventsAbout(agent.account.id)).toMatchObject([
            { actorId: agent.account.id, affectedAccountId: agent.account.id, type: AuditEventType.AccountDeactivated }
        ]);
    });

    it('E9. records one event however many times the same deactivation is made, in turn or at once', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const again = await customer('again@example.com');
        const racing = await customer('racing@example.com');

        expect((await admin.patch(`/account/admin/${again.id}/deactivate`)).status).toBe(200);
        expect((await admin.patch(`/account/admin/${again.id}/deactivate`)).status).toBe(200);
        expect(await eventsAbout(again.id)).toHaveLength(1);

        const answers = await Promise.all([
            admin.patch(`/account/admin/${racing.id}/deactivate`),
            admin.patch(`/account/admin/${racing.id}/deactivate`)
        ]);

        expect(answers.map(({ status }) => status)).toEqual([200, 200]);
        expect(await eventsAbout(racing.id)).toHaveLength(1);
    });

    it('E10. keeps the account active when the audit record cannot be written', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await admin.patch(`/account/admin/${target.id}/deactivate`)).status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect((await signedIn(target.email)).isSignedIn).toBe(true);
        expect(await eventsAbout(target.id)).toEqual([]);

        expect((await admin.patch(`/account/admin/${target.id}/deactivate`)).status).toBe(200);
        expect(await eventsAbout(target.id)).toHaveLength(1);
    });

    it('E11. records a reactivation as a separate event, after the deactivation it follows', async () => {
        const { account: root, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const before = Date.now();

        expect((await admin.patch(`/account/admin/${target.id}/deactivate`)).status).toBe(200);

        const [deactivation] = await eventsAbout(target.id);

        expect((await admin.patch(`/account/admin/${target.id}/activate`)).status).toBe(200);

        const events = await eventsAbout(target.id);

        expect(events).toEqual([
            deactivation,
            {
                actorId: root.id,
                affectedAccountId: target.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { activationType: 'reactivation' },
                organizationId: null,
                type: AuditEventType.AccountActivated
            }
        ]);
        expect(events[1].createdOn.getTime()).toBeGreaterThanOrEqual(before - 1000);
        expect((await signedIn(target.email)).isSignedIn).toBe(true);
    });

    it('E12. records nothing when the account was already active, including staff activating themselves', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);

        expect((await admin.patch(`/account/admin/${target.id}/activate`)).status).toBe(200);
        expect((await agent.client.post('/account/activate')).status).toBe(201);
        expect(await eventsAbout(target.id)).toEqual([]);
        expect(await eventsAbout(agent.account.id)).toEqual([]);
    });

    it('E13. records one reactivation however many times it is made, in turn or at once', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const again = await customer('again@example.com');
        const racing = await customer('racing@example.com');
        const activations = async (accountID: string) =>
            (await eventsAbout(accountID)).filter(({ type }) => type === AuditEventType.AccountActivated);

        for (const account of [again, racing]) {
            expect((await admin.patch(`/account/admin/${account.id}/deactivate`)).status).toBe(200);
        }

        expect((await admin.patch(`/account/admin/${again.id}/activate`)).status).toBe(200);
        expect((await admin.patch(`/account/admin/${again.id}/activate`)).status).toBe(200);
        expect(await activations(again.id)).toHaveLength(1);

        const answers = await Promise.all([
            admin.patch(`/account/admin/${racing.id}/activate`),
            admin.patch(`/account/admin/${racing.id}/activate`)
        ]);

        expect(answers.map(({ status }) => status)).toEqual([200, 200]);
        expect(await activations(racing.id)).toHaveLength(1);
    });

    it('E14. records nothing for a reactivation that is refused or finds no account', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const other = await customer('other@example.com');
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);

        expect((await admin.patch(`/account/admin/${target.id}/deactivate`)).status).toBe(200);

        for (const client of [await signedIn(other.email), agent.client]) {
            expect((await client.patch(`/account/admin/${target.id}/activate`)).status).toBe(403);
        }

        expect((await admin.patch(`/account/admin/${unknownID}/activate`)).status).toBe(404);
        expect((await eventsAbout(target.id)).map(({ type }) => type)).toEqual([AuditEventType.AccountDeactivated]);
        expect(await eventsAbout(unknownID)).toEqual([]);
    });

    it('E15. keeps the account deactivated when the audit record cannot be written', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const dataSource = harness.app.get(DataSource);

        expect((await admin.patch(`/account/admin/${target.id}/deactivate`)).status).toBe(200);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await admin.patch(`/account/admin/${target.id}/activate`)).status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        const refused = await harness.client().post('/account/login', { email: target.email, password: testPassword });

        expect(refused.status).toBe(403);
        expect((await eventsAbout(target.id)).map(({ type }) => type)).toEqual([AuditEventType.AccountDeactivated]);

        expect((await admin.patch(`/account/admin/${target.id}/activate`)).status).toBe(200);
        expect((await eventsAbout(target.id)).map(({ type }) => type)).toEqual([
            AuditEventType.AccountDeactivated,
            AuditEventType.AccountActivated
        ]);
    });

    it('E4. lets an admin change a role, takes a demoted agent out of its teams, and refuses everyone else', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const member = await customer('member@example.com');
        const agent = await withRole(admin, 'agent@example.com', AccountRole.PlatformAgent);

        for (const client of [await signedIn(member.email), agent.client]) {
            const refused = await client.patch(`/account/admin/${member.id}/role`, { role: AccountRole.PlatformAgent });

            expect(refused.status).toBe(403);
        }

        const given = await admin.patch(`/account/admin/${member.id}/role`, { role: AccountRole.PlatformAgent });

        expect(given.status).toBe(200);
        expect(given.body.data).toEqual({ id: member.id, role: AccountRole.PlatformAgent });
        expect((await admin.patch(`/account/admin/${member.id}/role`, { role: 'owner' })).status).toBe(400);

        const team = await admin.post('/team', { code: 'support', name: 'Support' });
        const teamID = team.body.data.id;

        await admin.post(`/team/member/${teamID}`, { accountID: agent.account.id });

        expect((await admin.get(`/team/${teamID}`)).body.data.accountList).toHaveLength(1);

        expect(
            (await admin.patch(`/account/admin/${agent.account.id}/role`, { role: AccountRole.OrganizationAdmin }))
                .status
        ).toBe(400);

        await giveRole(admin, agent.account.id, null);

        expect((await admin.get(`/team/${teamID}`)).body.data.accountList).toEqual([]);
    });

    it('E5. never lets the last admin be demoted, even when two admins demote each other at once', async () => {
        const { account: first, client: firstClient } = await setupAdminAccount(harness, 'first@example.com');
        const lone = await firstClient.patch(`/account/admin/${first.id}/role`, { role: AccountRole.PlatformAgent });

        expect(lone.status).toBe(403);
        expect(lone.body.message).toBe('The install must keep at least one platform admin.');

        const second = await withRole(firstClient, 'second@example.com', AccountRole.PlatformAdmin);
        const demotions = await Promise.all([
            firstClient.patch(`/account/admin/${second.account.id}/role`, { role: AccountRole.PlatformAgent }),
            second.client.patch(`/account/admin/${first.id}/role`, { role: AccountRole.PlatformAgent })
        ]);

        expect(demotions.map(({ status }) => status).sort()).toEqual([200, 403]);
        expect(await accountRepository(harness).countBy({ role: AccountRole.PlatformAdmin })).toBe(1);
    });

    it('E16. records each platform role change, from and to no role, with the admin who made it', async () => {
        const { account: root, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const path = `/account/admin/${target.id}/role`;

        expect((await admin.patch(path, { role: AccountRole.PlatformAgent })).status).toBe(200);
        expect((await admin.patch(path, { role: null })).status).toBe(200);

        const change = (previousRole: AccountRole | null, newRole: AccountRole | null) => ({
            actorId: root.id,
            affectedAccountId: target.id,
            createdOn: expect.any(Date),
            id: expect.any(String),
            metadata: { newRole, previousRole, scope: RoleChangeScope.Platform },
            organizationId: null,
            type: AuditEventType.AccountRoleChanged
        });

        expect(await roleChangesAbout(target.id)).toEqual([
            change(null, AccountRole.PlatformAgent),
            change(AccountRole.PlatformAgent, null)
        ]);
    });

    it('E17. records nothing for a role the account already has, or a change that is refused', async () => {
        const { account: root, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await customer('target@example.com');
        const path = `/account/admin/${target.id}/role`;

        expect((await admin.patch(path, { role: null })).status).toBe(200);
        expect((await admin.patch(path, { role: AccountRole.OrganizationAdmin })).status).toBe(400);
        expect((await admin.patch(`/account/admin/${root.id}/role`, { role: AccountRole.PlatformAgent })).status).toBe(
            403
        );
        expect((await admin.patch(`/account/admin/${root.id}/role`, { role: AccountRole.PlatformAdmin })).status).toBe(
            200
        );
        expect(
            (await admin.patch(`/account/admin/${unknownID}/role`, { role: AccountRole.PlatformAgent })).status
        ).toBe(404);

        expect(await roleChangesAbout(target.id)).toEqual([]);
        expect(await roleChangesAbout(root.id)).toEqual([]);
    });

    it('E18. keeps the platform role when the audit record cannot be written', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const target = await signedIn((await customer('target@example.com')).email);
        const dataSource = harness.app.get(DataSource);
        const targetID = (await target.post('/account')).body.data.id;
        const path = `/account/admin/${targetID}/role`;

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await admin.patch(path, { role: AccountRole.PlatformAgent })).status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect((await target.post('/account')).body.data.role).toBeNull();
        expect(await roleChangesAbout(targetID)).toEqual([]);

        expect((await admin.patch(path, { role: AccountRole.PlatformAgent })).status).toBe(200);
        expect(await roleChangesAbout(targetID)).toHaveLength(1);
    });

    it('E6. answers 401 to every protected account route when no one is signed in', async () => {
        const client = harness.client();
        const routes: [string, () => Promise<{ status: number }>][] = [
            ['POST /account', () => client.post('/account')],
            ['GET /account', () => client.get('/account')],
            ['PATCH /account/update', () => client.patch('/account/update', { firstName: 'A', lastName: 'B' })],
            ['POST /account/logout', () => client.post('/account/logout')],
            ['POST /account/activate', () => client.post('/account/activate')],
            ['DELETE /account/deactivate', () => client.delete('/account/deactivate')],
            ['PATCH /account/password-change', () => client.patch('/account/password-change', {})],
            ['GET /account/admin', () => client.get('/account/admin')],
            ['GET /account/admin/:id', () => client.get(`/account/admin/${unknownID}`)],
            ['PATCH /account/admin/:id/activate', () => client.patch(`/account/admin/${unknownID}/activate`)],
            ['PATCH /account/admin/:id/deactivate', () => client.patch(`/account/admin/${unknownID}/deactivate`)],
            ['PATCH /account/admin/:id/role', () => client.patch(`/account/admin/${unknownID}/role`, {})]
        ];
        const statuses = await Promise.all(routes.map(async ([name, send]) => `${name}: ${(await send()).status}`));

        expect(statuses).toEqual(routes.map(([name]) => `${name}: 401`));
    });
});
