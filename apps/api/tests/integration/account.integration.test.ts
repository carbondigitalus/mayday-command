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

    it('E4. lets an admin change a role, takes a demoted agent out of its departments, and refuses everyone else', async () => {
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

        const department = await admin.post('/department', { code: 'support', name: 'Support' });
        const departmentID = department.body.data.id;

        await admin.post(`/department/member/${departmentID}`, { accountID: agent.account.id });

        expect((await admin.get(`/department/${departmentID}`)).body.data.accountList).toHaveLength(1);

        expect(
            (await admin.patch(`/account/admin/${agent.account.id}/role`, { role: AccountRole.OrganizationAdmin }))
                .status
        ).toBe(400);

        await giveRole(admin, agent.account.id, null);

        expect((await admin.get(`/department/${departmentID}`)).body.data.accountList).toEqual([]);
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
