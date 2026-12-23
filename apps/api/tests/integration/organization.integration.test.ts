// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import sharp from 'sharp';
import { DataSource, Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import {
    accountRepository,
    RegisteredAccount,
    registerAccount,
    giveRole,
    setupAdminAccount,
    testPassword,
    verifyAccount
} from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { addMember, createOrganization } from './support/organizations';
import { readStoredObject } from './support/storage';
import Asset from 'src/database/asset.entity';
import AuditEvent from 'src/database/audit-event.entity';
import MembershipCopyService, {
    copiedMembershipTable,
    legacyMembershipTable
} from 'src/membership/membership-copy.service';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';

/** An ID no account has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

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

    /** The role an account holds in each organization it belongs to, by organization ID. */
    function rolesByOrganization(account: { membershipList: { organization: { id: string }; role: AccountRole }[] }) {
        return Object.fromEntries(account.membershipList.map(({ organization, role }) => [organization.id, role]));
    }

    /** The role-change events written for `affectedAccountId`, oldest first. */
    function roleChangesAbout(affectedAccountId: string) {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { affectedAccountId, type: AuditEventType.AccountRoleChanged }
            });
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
        expect((await whoAmI(admin)).membershipList).toEqual([]);
        expect((await admin.get(`/organization/${created.body.data.id}/member`)).body.data).toEqual([]);
    });

    it('F2. makes whoever creates an organization its admin, leaving their other memberships as they are', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const founder = await customer('founder@example.com');
        const theirs = await createOrganization(admin, 'Theirs');

        await addMember(harness, founder.account.id, theirs, AccountRole.OrganizationMember);

        const founded = await createOrganization(founder.client, 'Founders');
        const self = await whoAmI(founder.client);

        expect(self.role).toBeNull();
        expect(rolesByOrganization(self)).toEqual({
            [founded]: AccountRole.OrganizationAdmin,
            [theirs]: AccountRole.OrganizationMember
        });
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

    it('F7. removes a member, but never the last admin', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const stranger = await customer('stranger@example.com');
        const organizationID = await createOrganization(owner.client, 'Crew');

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const removed = await admin.delete(`/organization/${organizationID}/member/${member.account.id}`);

        expect(removed.status).toBe(200);
        expect(removed.body.data).toEqual({ status: 'success' });
        expect(await whoAmI(member.client)).toMatchObject({ membershipList: [], role: null });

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

    it('F10. gives an admin of one organization no more than their membership allows in another', async () => {
        const owner = await customer('owner@example.com');
        const outsider = await customer('outsider@example.com');
        const organizationID = await createOrganization(owner.client, 'Target');

        await createOrganization(outsider.client, 'Own');
        await addMember(harness, outsider.account.id, organizationID, AccountRole.OrganizationMember);

        const path = `/organization/${organizationID}`;

        expect((await outsider.client.get(path)).status).toBe(200);
        expect((await outsider.client.get(`${path}/member`)).status).toBe(403);
        expect((await outsider.client.patch(path, { name: 'Taken' })).status).toBe(403);
        expect((await outsider.client.delete(`${path}/member/${owner.account.id}`)).status).toBe(403);
        expect(
            (
                await outsider.client.post(`/invitation/organization/${organizationID}`, {
                    invitedEmail: 'friend@example.com',
                    role: AccountRole.OrganizationAdmin
                })
            ).status
        ).toBe(403);
        expect((await outsider.client.delete(path)).status).toBe(403);
    });

    it('F12. lets the organization’s admin or a platform admin promote and demote members, and no one else', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const rival = await customer('rival@example.com');
        const agent = await customer('agent@example.com');
        const organizationID = await createOrganization(owner.client, 'Ranks');

        await createOrganization(rival.client, 'Rival');
        await giveRole(admin, agent.account.id, AccountRole.PlatformAgent);
        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const path = (accountID: string) => `/organization/${organizationID}/member/${accountID}`;
        const promote = { role: AccountRole.OrganizationAdmin };
        const demote = { role: AccountRole.OrganizationMember };

        for (const client of [member.client, rival.client, agent.client]) {
            expect((await client.patch(path(member.account.id), promote)).status).toBe(403);
        }

        expect((await harness.client().patch(path(member.account.id), promote)).status).toBe(401);
        expect((await owner.client.patch(path(member.account.id), { role: AccountRole.PlatformAdmin })).status).toBe(
            400
        );
        expect((await owner.client.patch(path(rival.account.id), promote)).status).toBe(404);

        const promoted = await owner.client.patch(path(member.account.id), promote);

        expect(promoted.status).toBe(200);
        expect(promoted.body.data).toEqual({ id: member.account.id, role: AccountRole.OrganizationAdmin });
        expect((await member.client.get(`/organization/${organizationID}/member`)).status).toBe(200);

        expect((await member.client.patch(path(owner.account.id), demote)).status).toBe(200);
        expect((await owner.client.get(`/organization/${organizationID}/member`)).status).toBe(403);

        const last = await admin.patch(path(member.account.id), demote);

        expect(last.status).toBe(403);
        expect(last.body.message).toBe('An organization must keep at least one admin.');
        expect((await admin.patch(path(owner.account.id), promote)).status).toBe(200);
    });

    it('F13. keeps one admin when two admins demote each other at once', async () => {
        const first = await customer('first@example.com');
        const second = await customer('second@example.com');
        const organizationID = await createOrganization(first.client, 'Standoff');

        await addMember(harness, second.account.id, organizationID, AccountRole.OrganizationAdmin);

        const demote = (client: Client, accountID: string) =>
            client.patch(`/organization/${organizationID}/member/${accountID}`, {
                role: AccountRole.OrganizationMember
            });
        const demotions = await Promise.all([
            demote(first.client, second.account.id),
            demote(second.client, first.account.id)
        ]);

        expect(demotions.map(({ status }) => status).sort()).toEqual([200, 403]);
    });

    it('F17. records an organization’s creator as its first member, and records nothing when staff create it', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const founder = await customer('founder@example.com');
        const founded = await createOrganization(founder.client, 'Founders');
        const staffed = await createOrganization(admin, 'Staffed');
        const events = harness.app.get(DataSource).getRepository(AuditEvent);
        const grants = (organizationId: string) =>
            events.findBy({ organizationId, type: AuditEventType.OrganizationMembershipGranted });

        expect(await grants(founded)).toEqual([
            {
                actorId: founder.account.id,
                affectedAccountId: founder.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { role: AccountRole.OrganizationAdmin, source: AuditGrantSource.OrganizationCreation },
                organizationId: founded,
                type: AuditEventType.OrganizationMembershipGranted
            }
        ]);
        expect(await grants(staffed)).toEqual([]);
    });

    it('F14. records each removal in the audit history, with who removed whom, from where and as what', async () => {
        const { account: root, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const second = await customer('second@example.com');
        const organizationID = await createOrganization(owner.client, 'Crew');
        const otherID = await createOrganization(owner.client, 'Other');
        const before = Date.now();

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);
        await addMember(harness, member.account.id, otherID, AccountRole.OrganizationMember);
        await addMember(harness, second.account.id, organizationID, AccountRole.OrganizationAdmin);

        expect((await admin.delete(`/organization/${organizationID}/member/${member.account.id}`)).status).toBe(200);
        expect((await second.client.delete(`/organization/${organizationID}/member/${second.account.id}`)).status).toBe(
            200
        );

        const events = await harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { organizationId: organizationID, type: AuditEventType.OrganizationMembershipRemoved }
            });

        expect(events).toEqual([
            {
                actorId: root.id,
                affectedAccountId: member.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { role: AccountRole.OrganizationMember },
                organizationId: organizationID,
                type: AuditEventType.OrganizationMembershipRemoved
            },
            {
                actorId: second.account.id,
                affectedAccountId: second.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { role: AccountRole.OrganizationAdmin },
                organizationId: organizationID,
                type: AuditEventType.OrganizationMembershipRemoved
            }
        ]);
        expect(events[0].createdOn.getTime()).toBeGreaterThanOrEqual(before - 1000);
        expect(rolesByOrganization(await whoAmI(member.client))).toEqual({ [otherID]: AccountRole.OrganizationMember });
    });

    it('F15. records nothing for a removal it refuses', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const stranger = await customer('stranger@example.com');
        const organizationID = await createOrganization(owner.client, 'Crew');

        expect((await owner.client.delete(`/organization/${organizationID}/member/${owner.account.id}`)).status).toBe(
            403
        );
        expect((await admin.delete(`/organization/${organizationID}/member/${stranger.account.id}`)).status).toBe(404);
        expect(
            await harness.app
                .get(DataSource)
                .getRepository(AuditEvent)
                .findBy({ organizationId: organizationID, type: AuditEventType.OrganizationMembershipRemoved })
        ).toEqual([]);
    });

    it('F16. keeps the member, and every other membership, when the audit record cannot be written', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const bystander = await customer('bystander@example.com');
        const organizationID = await createOrganization(owner.client, 'Crew');
        const otherID = await createOrganization(owner.client, 'Other');
        const dataSource = harness.app.get(DataSource);

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);
        await addMember(harness, member.account.id, otherID, AccountRole.OrganizationMember);
        await addMember(harness, bystander.account.id, organizationID, AccountRole.OrganizationMember);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            const refused = await admin.delete(`/organization/${organizationID}/member/${member.account.id}`);

            expect(refused.status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect(rolesByOrganization(await whoAmI(member.client))).toEqual({
            [organizationID]: AccountRole.OrganizationMember,
            [otherID]: AccountRole.OrganizationMember
        });
        expect(rolesByOrganization(await whoAmI(bystander.client))).toEqual({
            [organizationID]: AccountRole.OrganizationMember
        });
        expect(
            await dataSource
                .getRepository(AuditEvent)
                .findBy({ organizationId: organizationID, type: AuditEventType.OrganizationMembershipRemoved })
        ).toEqual([]);

        const retried = await admin.delete(`/organization/${organizationID}/member/${member.account.id}`);

        expect(retried.status).toBe(200);
        expect(
            await dataSource
                .getRepository(AuditEvent)
                .countBy({ organizationId: organizationID, type: AuditEventType.OrganizationMembershipRemoved })
        ).toBe(1);
    });

    it('F18. records each member role change, by an organization admin or a platform admin, with both roles', async () => {
        const { account: root, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const organizationID = await createOrganization(owner.client, 'Ranks');

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const path = `/organization/${organizationID}/member/${member.account.id}`;

        expect((await owner.client.patch(path, { role: AccountRole.OrganizationAdmin })).status).toBe(200);
        expect((await admin.patch(path, { role: AccountRole.OrganizationMember })).status).toBe(200);

        expect(await roleChangesAbout(member.account.id)).toEqual([
            {
                actorId: owner.account.id,
                affectedAccountId: member.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: {
                    newRole: AccountRole.OrganizationAdmin,
                    previousRole: AccountRole.OrganizationMember,
                    scope: RoleChangeScope.Organization
                },
                organizationId: organizationID,
                type: AuditEventType.AccountRoleChanged
            },
            {
                actorId: root.id,
                affectedAccountId: member.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: {
                    newRole: AccountRole.OrganizationMember,
                    previousRole: AccountRole.OrganizationAdmin,
                    scope: RoleChangeScope.Organization
                },
                organizationId: organizationID,
                type: AuditEventType.AccountRoleChanged
            }
        ]);
    });

    it('F19. records nothing when the member already has the role, or the change is refused', async () => {
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const organizationID = await createOrganization(owner.client, 'Ranks');

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const path = (accountID: string) => `/organization/${organizationID}/member/${accountID}`;

        expect(
            (await owner.client.patch(path(member.account.id), { role: AccountRole.OrganizationMember })).status
        ).toBe(200);
        expect((await owner.client.patch(path(owner.account.id), { role: AccountRole.OrganizationAdmin })).status).toBe(
            200
        );
        expect(
            (await owner.client.patch(path(owner.account.id), { role: AccountRole.OrganizationMember })).status
        ).toBe(403);
        expect(
            (await member.client.patch(path(owner.account.id), { role: AccountRole.OrganizationMember })).status
        ).toBe(403);
        expect((await owner.client.patch(path(unknownID), { role: AccountRole.OrganizationAdmin })).status).toBe(404);

        expect(await roleChangesAbout(member.account.id)).toEqual([]);
        expect(await roleChangesAbout(owner.account.id)).toEqual([]);
    });

    it('F20. keeps the member role when the audit record cannot be written', async () => {
        const owner = await customer('owner@example.com');
        const member = await customer('member@example.com');
        const organizationID = await createOrganization(owner.client, 'Ranks');
        const dataSource = harness.app.get(DataSource);
        const path = `/organization/${organizationID}/member/${member.account.id}`;

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await owner.client.patch(path, { role: AccountRole.OrganizationAdmin })).status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect(rolesByOrganization(await whoAmI(member.client))).toEqual({
            [organizationID]: AccountRole.OrganizationMember
        });
        expect(await roleChangesAbout(member.account.id)).toEqual([]);

        expect((await owner.client.patch(path, { role: AccountRole.OrganizationAdmin })).status).toBe(200);
        expect(await roleChangesAbout(member.account.id)).toHaveLength(1);
    });

    it('F11. copies the memberships of an install from before roles were per organization, once', async () => {
        const boss = await customer('boss@example.com');
        const staffer = await customer('staffer@example.com');
        const organizationID = await createOrganization(boss.client, 'Legacy');
        const dataSource = harness.app.get(DataSource);
        const copy = harness.app.get(MembershipCopyService, { strict: false });

        await dataSource.query('DELETE FROM "membership"');
        await dataSource.query(`DROP TABLE IF EXISTS "${copiedMembershipTable}"`);
        await dataSource.query(`CREATE TABLE "${legacyMembershipTable}" ("accountId" uuid, "organizationId" uuid)`);
        await dataSource.query('UPDATE "account" SET "role" = $1 WHERE "id" = $2', [
            AccountRole.OrganizationAdmin,
            boss.account.id
        ]);
        await dataSource.query('UPDATE "account" SET "role" = $1 WHERE "id" = $2', [
            AccountRole.OrganizationMember,
            staffer.account.id
        ]);
        await dataSource.query(`INSERT INTO "${legacyMembershipTable}" VALUES ($1, $3), ($2, $3)`, [
            boss.account.id,
            staffer.account.id,
            organizationID
        ]);

        await copy.onApplicationBootstrap();

        expect(await whoAmI(boss.client)).toMatchObject({ role: null });
        expect(rolesByOrganization(await whoAmI(boss.client))).toEqual({
            [organizationID]: AccountRole.OrganizationAdmin
        });
        expect(rolesByOrganization(await whoAmI(staffer.client))).toEqual({
            [organizationID]: AccountRole.OrganizationMember
        });

        await dataSource.query('DELETE FROM "membership"');
        await copy.onApplicationBootstrap();

        expect((await whoAmI(staffer.client)).membershipList).toEqual([]);

        await dataSource.query(`DROP TABLE "${copiedMembershipTable}"`);
    });
});
