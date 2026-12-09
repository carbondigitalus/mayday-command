// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import sharp from 'sharp';
import { Repository } from 'typeorm';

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
import { readStoredObject } from './support/storage';
import Asset from 'src/database/asset.entity';

/** The name the logo upload's file field is sent under. */
const logoField = 'file';

describe('organizations', () => {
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

    /** A verified account that holds no role yet, with a client signed in as it. */
    async function customer(email: string): Promise<{ account: RegisteredAccount; client: Client }> {
        const account = await registerAccount(harness, email);

        await verifyAccount(harness, account);

        const client = harness.client();

        await client.post('/account/login', { email, password: testPassword });

        return { account, client };
    }

    /** What `client`'s own account looks like: its role and the organizations it belongs to. */
    async function whoAmI(client: Client) {
        return (await client.post('/account')).body.data;
    }

    /** A picture of `width` by `height` in `format`, made on the spot. */
    function picture(width: number, height: number, format: 'jpeg' | 'png') {
        return sharp({ create: { background: '#c0392b', channels: 3, height, width } })
            [format]()
            .toBuffer();
    }

    /** Uploads `file` as the organization's logo. */
    function uploadLogo(client: Client, organizationID: string, file: Buffer, contentType: string) {
        return client.upload(`/organization/${organizationID}/logo`, logoField, file, {
            contentType,
            filename: 'logo'
        });
    }

    it('F1. lets an admin create an organization without joining it', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const created = await admin.post('/organization', { name: 'Acme' });

        expect(created.status).toBe(201);
        expect(created.body.data).toMatchObject({ id: expect.any(String), isActive: true, name: 'Acme' });
        expect((await whoAmI(admin)).organizationList).toEqual([]);
        expect((await admin.get(`/organization/${created.body.data.id}/member`)).body.data).toEqual([]);
    });

    it('F2. makes a person with no role the admin of the organization they create, and keeps any role they have', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const founder = await customer('founder@example.com');
        const existing = await customer('existing@example.com');

        await giveRole(admin, existing.account.id, AccountRole.OrganizationMember);

        const founded = await createOrganization(founder.client, 'Founders');
        const joined = await createOrganization(existing.client, 'Existing');
        const founderSelf = await whoAmI(founder.client);
        const existingSelf = await whoAmI(existing.client);

        expect(founderSelf.role).toBe(AccountRole.OrganizationAdmin);
        expect(founderSelf.organizationList.map(({ id }: { id: string }) => id)).toEqual([founded]);
        expect(existingSelf.role).toBe(AccountRole.OrganizationMember);
        expect(existingSelf.organizationList.map(({ id }: { id: string }) => id)).toEqual([joined]);
    });

    it('F3. lists every active organization for staff and only a person’s own for anyone else', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const first = await customer('first@example.com');
        const second = await customer('second@example.com');
        await createOrganization(first.client, 'First');
        await createOrganization(second.client, 'Second');
        const retiredID = await createOrganization(admin, 'Retired');

        expect((await admin.delete(`/organization/${retiredID}`)).status).toBe(200);

        const names = async (client: Client) =>
            (await client.get('/organization')).body.data.map(({ name }: { name: string }) => name).sort();

        expect(await names(admin)).toEqual(['First', 'Second']);
        expect(await names(first.client)).toEqual(['First']);
        expect(await names(second.client)).toEqual(['Second']);
    });

    it('F4. shows members only to their organization’s admin and staff, ordered by name', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const al = await customer('al@example.com');
        const bob = await customer('bob@example.com');
        const outsider = await customer('outsider@example.com');
        const organizationID = await createOrganization(owner.client, 'Ordered');

        await accountRepository(harness).update({ id: owner.account.id }, { firstName: 'Amy', lastName: 'Zeta' });
        await accountRepository(harness).update({ id: al.account.id }, { firstName: 'Al', lastName: 'Alpha' });
        await accountRepository(harness).update({ id: bob.account.id }, { firstName: 'Bob', lastName: 'Alpha' });
        await addMember(harness, al.account.id, organizationID, AccountRole.OrganizationMember);
        await addMember(harness, bob.account.id, organizationID, AccountRole.OrganizationMember);

        const members = await owner.client.get(`/organization/${organizationID}/member`);

        expect(members.status).toBe(200);
        expect(
            members.body.data.map(({ firstName, lastName }: Record<string, string>) => `${lastName} ${firstName}`)
        ).toEqual(['Alpha Al', 'Alpha Bob', 'Zeta Amy']);
        expect(Object.keys(members.body.data[0]).sort()).toEqual(['email', 'firstName', 'id', 'lastName', 'role']);
        expect((await admin.get(`/organization/${organizationID}/member`)).status).toBe(200);
        expect((await al.client.get(`/organization/${organizationID}`)).status).toBe(200);
        expect((await al.client.get(`/organization/${organizationID}/member`)).status).toBe(403);
        expect((await outsider.client.get(`/organization/${organizationID}`)).status).toBe(403);
        expect((await outsider.client.get(`/organization/${organizationID}/member`)).status).toBe(403);
    });

    it('F5. lets only the organization’s admin or staff rename it, and ignores every other field', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const rival = await customer('rival@example.com');
        const organizationID = await createOrganization(owner.client, 'Before');

        await createOrganization(rival.client, 'Rival');
        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const renamed = await owner.client.patch(`/organization/${organizationID}`, {
            id: '00000000-0000-4000-8000-000000000000',
            isActive: false,
            name: 'After'
        });

        expect(renamed.status).toBe(200);
        expect(renamed.body.data).toMatchObject({ id: organizationID, isActive: true, name: 'After' });
        expect((await member.client.patch(`/organization/${organizationID}`, { name: 'Nope' })).status).toBe(403);
        expect((await rival.client.patch(`/organization/${organizationID}`, { name: 'Nope' })).status).toBe(403);
        expect((await admin.patch(`/organization/${organizationID}`, { name: 'Staff' })).status).toBe(200);
        expect((await admin.get(`/organization/${organizationID}`)).body.data.name).toBe('Staff');
    });

    it('F6. deactivates an organization instead of deleting it, so it drops out of lists', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const rival = await customer('rival@example.com');
        const organizationID = await createOrganization(owner.client, 'Closing');

        expect((await rival.client.delete(`/organization/${organizationID}`)).status).toBe(403);

        const deleted = await admin.delete(`/organization/${organizationID}`);

        expect(deleted.status).toBe(200);
        expect(deleted.body.data).toMatchObject({ id: organizationID, isActive: false });
        expect((await admin.get('/organization')).body.data).toEqual([]);
        expect((await owner.client.get('/organization')).body.data).toEqual([]);
        expect((await admin.get(`/organization/${organizationID}`)).body.data.isActive).toBe(false);
    });

    it('F7. removes a member without changing their role, but never the last admin', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const stranger = await customer('stranger@example.com');
        const organizationID = await createOrganization(owner.client, 'Crew');

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const removed = await admin.delete(`/organization/${organizationID}/member/${member.account.id}`);

        expect(removed.status).toBe(200);
        expect(removed.body.data).toEqual({ status: 'success' });
        expect(await whoAmI(member.client)).toMatchObject({
            organizationList: [],
            role: AccountRole.OrganizationMember
        });

        const missing = await admin.delete(`/organization/${organizationID}/member/${stranger.account.id}`);

        expect(missing.status).toBe(404);
        expect(missing.body.message).toBe('That account is not a member of this organization.');

        const last = await owner.client.delete(`/organization/${organizationID}/member/${owner.account.id}`);

        expect(last.status).toBe(403);
        expect(last.body.message).toBe('An organization must keep at least one admin.');
    });

    it('F8. keeps one admin when two admins remove each other at once', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const first = await customer('first@example.com');
        const second = await customer('second@example.com');
        const organizationID = await createOrganization(first.client, 'Pair');

        await addMember(harness, second.account.id, organizationID, AccountRole.OrganizationAdmin);

        const removals = await Promise.all([
            first.client.delete(`/organization/${organizationID}/member/${second.account.id}`),
            second.client.delete(`/organization/${organizationID}/member/${first.account.id}`)
        ]);

        expect(removals.map(({ status }) => status).sort()).toEqual([200, 403]);

        const members = (await admin.get(`/organization/${organizationID}/member`)).body.data;

        expect(
            members.filter(({ role }: { role: AccountRole }) => role === AccountRole.OrganizationAdmin)
        ).toHaveLength(1);
    });

    it('F9. stores a logo as a scaled PNG, replaces it by deleting the old file, and refuses bad uploads', async () => {
        const owner = await customer('owner@example.com');
        const organizationID = await createOrganization(owner.client, 'Branded');
        const assets = harness.app.get<Repository<Asset>>(getRepositoryToken(Asset));
        const first = await uploadLogo(owner.client, organizationID, await picture(1600, 800, 'png'), 'image/png');

        expect(first.status).toBe(201);
        expect(first.body.data.logo).toMatchObject({ contentType: 'image/png', id: expect.any(String) });
        expect(first.body.data.logo).not.toHaveProperty('storageKey');

        const firstAsset = await assets.findOneByOrFail({ id: first.body.data.logo.id });
        const firstBytes = await readStoredObject(firstAsset.storageKey);

        expect(firstBytes).toBeDefined();
        expect(await sharp(firstBytes).metadata()).toMatchObject({ format: 'png', height: 400, width: 800 });
        expect((await owner.client.get(`/organization/${organizationID}`)).body.data.logo.id).toBe(firstAsset.id);

        const second = await uploadLogo(owner.client, organizationID, await picture(100, 100, 'jpeg'), 'image/jpeg');
        const secondAsset = await assets.findOneByOrFail({ id: second.body.data.logo.id });

        expect(second.status).toBe(201);
        expect(await sharp(await readStoredObject(secondAsset.storageKey)).metadata()).toMatchObject({
            format: 'png',
            height: 800,
            width: 800
        });
        expect(await readStoredObject(firstAsset.storageKey)).toBeUndefined();
        expect(await assets.findOneBy({ id: firstAsset.id })).toBeNull();

        const disguised = await uploadLogo(owner.client, organizationID, Buffer.from('not a picture'), 'image/png');

        expect(disguised.status).toBe(415);
        expect(disguised.body.message).toBe('That type of file is not allowed here.');

        const tooBig = await uploadLogo(owner.client, organizationID, Buffer.alloc(2 * 1024 * 1024 + 1), 'image/png');

        expect(tooBig.status).toBe(413);

        const none = await owner.client.post(`/organization/${organizationID}/logo`);

        expect(none.status).toBe(400);
        expect(none.body.message).toBe('A file is required.');
        expect((await owner.client.get(`/organization/${organizationID}`)).body.data.logo.id).toBe(secondAsset.id);
    });
});
