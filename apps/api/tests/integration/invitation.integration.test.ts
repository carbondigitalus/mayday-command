// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import InvitationStatus from '@mayday-command/utils/enums/InvitationStatus.enum';

// Custom Modules
import { giveRole, setupAdminAccount, signedInCustomer } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { addMember, createOrganization, invite } from './support/organizations';
import AccountService from 'src/account/account.service';
import AuditEvent from 'src/database/audit-event.entity';
import Invitation from 'src/database/invitation.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';

/** An ID no invitation has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

describe('invitations', () => {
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

    /** The invitations table, for a test that has to change what the API doesn't expose, such as an expiry. */
    function invitations(): Repository<Invitation> {
        return harness.app.get<Repository<Invitation>>(getRepositoryToken(Invitation));
    }

    /** The install, its admin, and an organization whose founder is its admin. */
    async function scene() {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const owner = await signedInCustomer(harness, 'owner@example.com');
        const organizationID = await createOrganization(owner.client, 'Acme');

        return { admin, organizationID, owner, path: `/invitation/organization/${organizationID}` };
    }

    /** The grant events written for `affectedAccountId` in the organization. */
    function grantsFor(organizationID: string, affectedAccountId: string) {
        return harness.app.get(DataSource).getRepository(AuditEvent).findBy({
            affectedAccountId,
            organizationId: organizationID,
            type: AuditEventType.OrganizationMembershipGranted
        });
    }

    /** The acceptance events written for the organization, oldest first. */
    function acceptancesFor(organizationID: string) {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { organizationId: organizationID, type: AuditEventType.OrganizationInvitationAccepted }
            });
    }

    /** The revocation events written for the organization, oldest first. */
    function revocationsFor(organizationID: string) {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { organizationId: organizationID, type: AuditEventType.OrganizationInvitationRevoked }
            });
    }

    /** The invitation-sent events written for the organization, oldest first. */
    function sendsFor(organizationID: string) {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { organizationId: organizationID, type: AuditEventType.OrganizationInvitationSent }
            });
    }

    /** The role-change events written for `affectedAccountId`, oldest first. */
    function roleChangesFor(affectedAccountId: string) {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .find({
                order: { createdOn: 'ASC' },
                where: { affectedAccountId, type: AuditEventType.AccountRoleChanged }
            });
    }

    /** The role an account holds in each organization it belongs to, by organization ID. */
    function rolesIn(account: { membershipList: { organization: { id: string }; role: AccountRole }[] }) {
        return Object.fromEntries(account.membershipList.map(({ organization, role }) => [organization.id, role]));
    }

    /** What `client`'s own account looks like: its role and the organizations it belongs to. */
    async function whoAmI(client: Client) {
        return (await client.post('/account')).body.data;
    }

    it('G1. lets an organization admin invite by email, with the token in the email and not the response', async () => {
        const { owner, path } = await scene();
        const response = await owner.client.post(path, {
            invitedEmail: 'New.Person@Example.com',
            role: AccountRole.OrganizationMember
        });

        expect(response.status).toBe(201);
        expect(response.body.data.invitation).toMatchObject({
            invitedEmail: 'new.person@example.com',
            role: AccountRole.OrganizationMember,
            status: InvitationStatus.Pending
        });

        const message = await harness.mailbox.waitFor({
            subject: /^You've been invited/,
            to: 'new.person@example.com'
        });

        expect(message.text).toContain('Acme');
        expect(message.html).toMatch(/\/invitation\/accept\?token=/);
        expect(Object.keys(response.body.data)).toEqual(['invitation']);
    });

    it('G2. refuses invitations that could do nothing, or that offer the wrong kind of role', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const member = await signedInCustomer(harness, 'member@example.com');

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const existing = await owner.client.post(path, {
            invitedEmail: member.account.email,
            role: AccountRole.OrganizationMember
        });

        expect(existing.status).toBe(409);
        expect(existing.body.message).toBe('That person is already a member of this organization.');

        const staff = await signedInCustomer(harness, 'staff@example.com');

        await giveRole(admin, staff.account.id, AccountRole.PlatformAgent);

        const hasRole = await admin.post('/invitation', {
            invitedEmail: staff.account.email,
            role: AccountRole.PlatformAgent
        });

        expect(hasRole.status).toBe(409);
        expect(hasRole.body.message).toBe(
            'That account already has a role. Change it from the account admin tools instead.'
        );

        const wrongForOrganization = await owner.client.post(path, {
            invitedEmail: 'x@example.com',
            role: AccountRole.PlatformAgent
        });

        expect(wrongForOrganization.status).toBe(400);
        expect(wrongForOrganization.body.message).toBe('An organization invitation must offer an organization role.');

        const wrongForPlatform = await admin.post('/invitation', {
            invitedEmail: 'x@example.com',
            role: AccountRole.OrganizationMember
        });

        expect(wrongForPlatform.status).toBe(400);
        expect(wrongForPlatform.body.message).toBe('A platform invitation must offer a platform role.');
    });

    it('G3. replaces an earlier pending invitation when the same person is invited again', async () => {
        const { owner, path } = await scene();
        const first = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationMember);
        const second = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationMember);

        expect(second.id).not.toBe(first.id);

        const pending = await owner.client.get(path);

        expect(pending.body.data.map(({ id }: { id: string }) => id)).toEqual([second.id]);

        const stale = await harness.client().post('/invitation/preview', { invitationToken: first.token });

        expect(stale.status).toBe(403);
        expect(stale.body.message).toBe('This invitation is no longer valid.');
        expect((await harness.client().post('/invitation/preview', { invitationToken: second.token })).status).toBe(
            201
        );
    });

    it('G4. shows an invitation’s details to anyone holding its token, and refuses a token that is not one', async () => {
        const { owner, path } = await scene();
        const sent = await invite(harness, owner.client, path, 'preview@example.com', AccountRole.OrganizationMember);
        const preview = await harness.client().post('/invitation/preview', { invitationToken: sent.token });

        expect(preview.status).toBe(201);
        expect(preview.body.data).toEqual({
            invitedEmail: 'preview@example.com',
            inviterFirstName: 'Test',
            inviterLastName: 'Person',
            organizationName: 'Acme',
            role: AccountRole.OrganizationMember
        });

        const garbage = await harness.client().post('/invitation/preview', { invitationToken: 'not-a-token' });

        expect(garbage.status).toBe(403);
        expect(garbage.body.message).toBe('Invalid token.');
    });

    it('G5. lets a new person register, verify and accept by token, and take the invited role and organization', async () => {
        const { owner, organizationID, path } = await scene();
        const sent = await invite(harness, owner.client, path, 'newcomer@example.com', AccountRole.OrganizationMember);
        const newcomer = await signedInCustomer(harness, 'newcomer@example.com');
        const accepted = await newcomer.client.post('/invitation/accept', { invitationToken: sent.token });

        expect(accepted.status).toBe(201);
        expect(accepted.body.data).toEqual({ status: InvitationStatus.Accepted });

        const self = await whoAmI(newcomer.client);

        expect(self.role).toBeNull();
        expect(self.membershipList).toMatchObject([
            { organization: { id: organizationID }, role: AccountRole.OrganizationMember }
        ]);
        expect((await owner.client.get(path)).body.data).toEqual([]);
    });

    it('G6. lists a person’s own invitations, and accepting one by ID joins the organization with the offered role', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const existing = await signedInCustomer(harness, 'existing@example.com');
        const elsewhere = await createOrganization(admin, 'Elsewhere');

        await addMember(harness, existing.account.id, elsewhere, AccountRole.OrganizationMember);

        const sent = await invite(harness, owner.client, path, existing.account.email, AccountRole.OrganizationAdmin);
        const mine = await existing.client.get('/invitation/account');

        expect(mine.status).toBe(200);
        expect(mine.body.data).toEqual([
            {
                createdOn: expect.any(String),
                expiresAt: expect.any(String),
                id: sent.id,
                invitedBy: { firstName: 'Test', id: expect.any(String), lastName: 'Person' },
                invitedEmail: existing.account.email,
                organization: { id: organizationID, name: 'Acme' },
                role: AccountRole.OrganizationAdmin,
                status: InvitationStatus.Pending
            }
        ]);

        const accepted = await existing.client.post(`/invitation/${sent.id}/accept`);

        expect(accepted.status).toBe(201);
        expect(accepted.body.data).toEqual({ status: InvitationStatus.Accepted });

        const self = await whoAmI(existing.client);

        expect(self.role).toBeNull();
        expect(
            Object.fromEntries(
                self.membershipList.map(({ organization, role }: { organization: { id: string }; role: string }) => [
                    organization.id,
                    role
                ])
            )
        ).toEqual({ [elsewhere]: AccountRole.OrganizationMember, [organizationID]: AccountRole.OrganizationAdmin });
    });

    it('G7. refuses to accept an invitation that was sent to someone else, and leaves it pending', async () => {
        const { owner, path } = await scene();
        const sent = await invite(harness, owner.client, path, 'intended@example.com', AccountRole.OrganizationMember);
        const other = await signedInCustomer(harness, 'other@example.com');
        const byToken = await other.client.post('/invitation/accept', { invitationToken: sent.token });
        const byID = await other.client.post(`/invitation/${sent.id}/accept`);

        expect(byToken.status).toBe(403);
        expect(byToken.body.message).toBe('This invitation was sent to a different email address.');
        expect(byID.status).toBe(403);
        expect((await whoAmI(other.client)).membershipList).toEqual([]);
        expect((await owner.client.get(path)).body.data.map(({ id }: { id: string }) => id)).toEqual([sent.id]);
    });

    it('G8. lets the invitee decline by token or by ID, but no one else by ID, and closes the invitation', async () => {
        const { owner, path } = await scene();
        const byToken = await invite(harness, owner.client, path, 'token@example.com', AccountRole.OrganizationMember);
        const declined = await harness.client().post('/invitation/decline', { invitationToken: byToken.token });

        expect(declined.status).toBe(201);
        expect(declined.body.data).toEqual({ status: InvitationStatus.Declined });

        const invitee = await signedInCustomer(harness, 'byid@example.com');
        const stranger = await signedInCustomer(harness, 'stranger@example.com');
        const byID = await invite(harness, owner.client, path, invitee.account.email, AccountRole.OrganizationMember);
        const refused = await stranger.client.post(`/invitation/${byID.id}/decline`);

        expect(refused.status).toBe(403);
        expect(refused.body.message).toBe('This invitation was sent to a different email address.');
        expect((await invitee.client.post(`/invitation/${byID.id}/decline`)).body.data).toEqual({
            status: InvitationStatus.Declined
        });

        const afterwards = await invitee.client.post('/invitation/accept', { invitationToken: byID.token });

        expect(afterwards.status).toBe(403);
        expect(afterwards.body.message).toBe('This invitation is no longer valid.');
    });

    it('G9. refuses an invitation that has expired, and leaves it out of both pending lists', async () => {
        const { owner, path } = await scene();
        const invitee = await signedInCustomer(harness, 'late@example.com');
        const sent = await invite(harness, owner.client, path, invitee.account.email, AccountRole.OrganizationMember);

        await invitations().update({ id: sent.id }, { expiresAt: new Date(0) });

        expect((await owner.client.get(path)).body.data).toEqual([]);
        expect((await invitee.client.get('/invitation/account')).body.data).toEqual([]);

        const byID = await invitee.client.post(`/invitation/${sent.id}/accept`);

        expect(byID.status).toBe(403);
        expect(byID.body.message).toBe('This invitation has expired. Please request a new one.');

        const byToken = await invitee.client.post('/invitation/accept', { invitationToken: sent.token });

        expect(byToken.status).toBe(403);
        expect(byToken.body.message).toBe('This invitation is no longer valid.');
        expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(InvitationStatus.Expired);
    });

    it('G10. lets only the organization’s admin or staff revoke an invitation', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const member = await signedInCustomer(harness, 'member@example.com');
        const rival = await signedInCustomer(harness, 'rival@example.com');

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);
        await createOrganization(rival.client, 'Rival');

        const first = await invite(harness, owner.client, path, 'first@example.com', AccountRole.OrganizationMember);
        const second = await invite(harness, owner.client, path, 'second@example.com', AccountRole.OrganizationMember);

        for (const client of [member.client, rival.client]) {
            const refused = await client.post(`/invitation/${first.id}/revoke`);

            expect(refused.status).toBe(403);
            expect(refused.body.message).toBe('You do not have permission to revoke this invitation.');
        }

        const byAdmin = await owner.client.post(`/invitation/${first.id}/revoke`);

        expect(byAdmin.status).toBe(201);
        expect(byAdmin.body.data).toEqual({ status: InvitationStatus.Revoked });
        expect((await admin.post(`/invitation/${second.id}/revoke`)).body.data).toEqual({
            status: InvitationStatus.Revoked
        });
        expect((await admin.post(`/invitation/${first.id}/revoke`)).status).toBe(403);
        expect((await admin.post(`/invitation/${unknownID}/revoke`)).status).toBe(404);
        expect((await harness.client().post('/invitation/preview', { invitationToken: first.token })).status).toBe(403);
    });

    it('G11. lets an admin invite a person to a platform role, which they take with no organization', async () => {
        const { admin, owner } = await scene();
        const refused = await owner.client.post('/invitation', {
            invitedEmail: 'agent@example.com',
            role: AccountRole.PlatformAgent
        });

        expect(refused.status).toBe(403);

        const sent = await invite(harness, admin, '/invitation', 'agent@example.com', AccountRole.PlatformAgent);
        const agent = await signedInCustomer(harness, 'agent@example.com');
        const accepted = await agent.client.post('/invitation/accept', { invitationToken: sent.token });

        expect(accepted.status).toBe(201);
        expect(await whoAmI(agent.client)).toMatchObject({ membershipList: [], role: AccountRole.PlatformAgent });
    });

    it('G12. lists only pending, unexpired invitations, for the organization and for the person', async () => {
        const { owner, path } = await scene();
        const other = await signedInCustomer(harness, 'second-owner@example.com');
        const otherID = await createOrganization(other.client, 'Other');
        const third = await signedInCustomer(harness, 'third-owner@example.com');
        const thirdID = await createOrganization(third.client, 'Third');
        const invitee = await signedInCustomer(harness, 'multi@example.com');
        const kept = await invite(harness, owner.client, path, invitee.account.email, AccountRole.OrganizationMember);
        const declined = await invite(
            harness,
            other.client,
            `/invitation/organization/${otherID}`,
            invitee.account.email,
            AccountRole.OrganizationMember
        );
        const expired = await invite(
            harness,
            third.client,
            `/invitation/organization/${thirdID}`,
            invitee.account.email,
            AccountRole.OrganizationMember
        );
        const revoked = await invite(
            harness,
            owner.client,
            path,
            'revoked@example.com',
            AccountRole.OrganizationMember
        );

        await invitee.client.post(`/invitation/${declined.id}/decline`);
        await invitations().update({ id: expired.id }, { expiresAt: new Date(0) });
        await owner.client.post(`/invitation/${revoked.id}/revoke`);

        const own = (await invitee.client.get('/invitation/account')).body.data;
        const roster = (await owner.client.get(path)).body.data;

        expect(own.map(({ id }: { id: string }) => id)).toEqual([kept.id]);
        expect(roster.map(({ id }: { id: string }) => id)).toEqual([kept.id]);
    });

    it('G13. records the grant when an invitation is accepted, by token or by ID, with the invitation and the accepter', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const newcomer = await signedInCustomer(harness, 'newcomer@example.com');
        const existing = await signedInCustomer(harness, 'existing@example.com');
        const elsewhere = await createOrganization(admin, 'Elsewhere');

        await addMember(harness, existing.account.id, elsewhere, AccountRole.OrganizationMember);

        const byToken = await invite(
            harness,
            owner.client,
            path,
            newcomer.account.email,
            AccountRole.OrganizationMember
        );
        const byID = await invite(harness, owner.client, path, existing.account.email, AccountRole.OrganizationAdmin);

        expect((await newcomer.client.post('/invitation/accept', { invitationToken: byToken.token })).status).toBe(201);
        expect((await existing.client.post(`/invitation/${byID.id}/accept`)).status).toBe(201);

        expect(await grantsFor(organizationID, newcomer.account.id)).toEqual([
            {
                actorId: newcomer.account.id,
                affectedAccountId: newcomer.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: {
                    invitationId: byToken.id,
                    role: AccountRole.OrganizationMember,
                    source: AuditGrantSource.Invitation
                },
                organizationId: organizationID,
                type: AuditEventType.OrganizationMembershipGranted
            }
        ]);
        expect(await grantsFor(organizationID, existing.account.id)).toMatchObject([
            {
                actorId: existing.account.id,
                metadata: {
                    invitationId: byID.id,
                    role: AccountRole.OrganizationAdmin,
                    source: AuditGrantSource.Invitation
                }
            }
        ]);
    });

    it('G14. records nothing more when the same grant is repeated, in turn or at once', async () => {
        const { organizationID, owner, path } = await scene();
        const newcomer = await signedInCustomer(harness, 'newcomer@example.com');
        const racer = await signedInCustomer(harness, 'racer@example.com');
        const sent = await invite(harness, owner.client, path, newcomer.account.email, AccountRole.OrganizationMember);
        const raced = await invite(harness, owner.client, path, racer.account.email, AccountRole.OrganizationMember);

        expect((await newcomer.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(201);
        expect((await newcomer.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(403);

        /** A repeat that skips the invitation's status check, as a retry of the grant itself would be. */
        await harness.app
            .get(AccountService)
            .addToOrganization(newcomer.account.id, AccountRole.OrganizationAdmin, organizationID, {
                actorID: newcomer.account.id,
                invitationID: sent.id,
                source: AuditGrantSource.Invitation
            });

        expect(await grantsFor(organizationID, newcomer.account.id)).toHaveLength(1);
        expect(rolesIn(await whoAmI(newcomer.client))).toEqual({ [organizationID]: AccountRole.OrganizationMember });

        const answers = await Promise.all([
            racer.client.post(`/invitation/${raced.id}/accept`),
            racer.client.post(`/invitation/${raced.id}/accept`)
        ]);

        expect(answers.map(({ status }) => status).every((status) => status < 500)).toBe(true);
        expect(await grantsFor(organizationID, racer.account.id)).toHaveLength(1);
        expect((await whoAmI(racer.client)).membershipList).toHaveLength(1);
    });

    it('G15. grants nothing and leaves the invitation pending when the audit record cannot be written', async () => {
        const { organizationID, owner, path } = await scene();
        const newcomer = await signedInCustomer(harness, 'newcomer@example.com');
        const sent = await invite(harness, owner.client, path, newcomer.account.email, AccountRole.OrganizationMember);
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await newcomer.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(
                500
            );
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect((await whoAmI(newcomer.client)).membershipList).toEqual([]);
        expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(InvitationStatus.Pending);
        expect(await grantsFor(organizationID, newcomer.account.id)).toEqual([]);

        expect((await newcomer.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(201);
        expect(await grantsFor(organizationID, newcomer.account.id)).toHaveLength(1);
    });

    it('G16. records the platform role an accepted invitation gives, with the accepter as the actor', async () => {
        const { admin } = await scene();
        const sent = await invite(harness, admin, '/invitation', 'agent@example.com', AccountRole.PlatformAgent);
        const agent = await signedInCustomer(harness, 'agent@example.com');

        expect((await agent.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(201);

        expect(await roleChangesFor(agent.account.id)).toEqual([
            {
                actorId: agent.account.id,
                affectedAccountId: agent.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { newRole: AccountRole.PlatformAgent, previousRole: null, scope: RoleChangeScope.Platform },
                organizationId: null,
                type: AuditEventType.AccountRoleChanged
            }
        ]);
    });

    it('G17. records no role change for an account that already has a role', async () => {
        const { admin } = await scene();
        const sent = await invite(harness, admin, '/invitation', 'agent@example.com', AccountRole.PlatformAgent);
        const agent = await signedInCustomer(harness, 'agent@example.com');

        await giveRole(admin, agent.account.id, AccountRole.PlatformAdmin);
        await agent.client.post('/invitation/accept', { invitationToken: sent.token });

        expect(await whoAmI(agent.client)).toMatchObject({ role: AccountRole.PlatformAdmin });
        expect(await roleChangesFor(agent.account.id)).toMatchObject([
            { actorId: expect.any(String), metadata: { newRole: AccountRole.PlatformAdmin, previousRole: null } }
        ]);
        expect(await roleChangesFor(agent.account.id)).toHaveLength(1);
    });

    it('G18. gives no platform role and leaves the invitation pending when the audit record cannot be written', async () => {
        const { admin } = await scene();
        const sent = await invite(harness, admin, '/invitation', 'agent@example.com', AccountRole.PlatformAgent);
        const agent = await signedInCustomer(harness, 'agent@example.com');
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await agent.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect(await whoAmI(agent.client)).toMatchObject({ role: null });
        expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(InvitationStatus.Pending);
        expect(await roleChangesFor(agent.account.id)).toEqual([]);

        expect((await agent.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(201);
        expect(await roleChangesFor(agent.account.id)).toHaveLength(1);
    });

    it('G19. records each organization invitation sent, by an organization admin or a platform admin', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const byOwner = await invite(harness, owner.client, path, 'one@example.com', AccountRole.OrganizationMember);
        const byAdmin = await invite(harness, admin, path, 'two@example.com', AccountRole.OrganizationAdmin);
        const [adminAccount] = await harness.app
            .get(DataSource)
            .query('SELECT "id" FROM "account" WHERE "email" = $1', ['root@example.com']);

        expect(await sendsFor(organizationID)).toEqual([
            {
                actorId: owner.account.id,
                affectedAccountId: owner.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { invitationId: byOwner.id, role: AccountRole.OrganizationMember },
                organizationId: organizationID,
                type: AuditEventType.OrganizationInvitationSent
            },
            {
                actorId: adminAccount.id,
                affectedAccountId: adminAccount.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { invitationId: byAdmin.id, role: AccountRole.OrganizationAdmin },
                organizationId: organizationID,
                type: AuditEventType.OrganizationInvitationSent
            }
        ]);
    });

    it('G20. keeps the token and the email address out of the event', async () => {
        const { organizationID, owner, path } = await scene();
        const sent = await invite(harness, owner.client, path, 'private@example.com', AccountRole.OrganizationMember);
        const rows = await harness.app
            .get(DataSource)
            .query('SELECT to_jsonb("audit_event") AS "row" FROM "audit_event" WHERE "organizationId" = $1', [
                organizationID
            ]);
        const stored = JSON.stringify(rows);

        expect(await sendsFor(organizationID)).toHaveLength(1);
        expect(stored).not.toContain(sent.token);
        expect(stored).not.toContain('private@example.com');
    });

    it('G21. records a second event for the new invitation when the same person is invited again', async () => {
        const { organizationID, owner, path } = await scene();
        const first = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationMember);
        const second = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationAdmin);

        expect((await sendsFor(organizationID)).map(({ metadata }) => metadata)).toEqual([
            { invitationId: first.id, role: AccountRole.OrganizationMember },
            { invitationId: second.id, role: AccountRole.OrganizationAdmin }
        ]);
    });

    it('G22. records nothing for a send that is refused, or for a platform invitation', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const member = await signedInCustomer(harness, 'member@example.com');
        const outsider = await signedInCustomer(harness, 'outsider@example.com');

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        const refused = [
            await owner.client.post(path, { invitedEmail: member.account.email, role: AccountRole.OrganizationMember }),
            await owner.client.post(path, { invitedEmail: 'x@example.com', role: AccountRole.PlatformAgent }),
            await member.client.post(path, { invitedEmail: 'x@example.com', role: AccountRole.OrganizationMember }),
            await outsider.client.post(path, { invitedEmail: 'x@example.com', role: AccountRole.OrganizationMember }),
            await harness.client().post(path, { invitedEmail: 'x@example.com', role: AccountRole.OrganizationMember })
        ];

        expect(refused.map(({ status }) => status)).toEqual([409, 400, 403, 403, 401]);

        await invite(harness, admin, '/invitation', 'agent@example.com', AccountRole.PlatformAgent);

        expect((await owner.client.delete(`/organization/${organizationID}`)).status).toBe(200);
        expect(
            (await owner.client.post(path, { invitedEmail: 'late@example.com', role: AccountRole.OrganizationMember }))
                .status
        ).toBe(403);

        const [adminAccount] = await harness.app
            .get(DataSource)
            .query('SELECT "id" FROM "account" WHERE "email" = $1', ['root@example.com']);

        expect(await sendsFor(organizationID)).toEqual([]);
        expect(
            await harness.app
                .get(DataSource)
                .getRepository(AuditEvent)
                .countBy({ actorId: adminAccount.id, type: AuditEventType.OrganizationInvitationSent })
        ).toBe(0);
    });

    it('G23. sends nothing, and keeps the earlier pending invitation, when the audit record cannot be written', async () => {
        const { organizationID, owner, path } = await scene();
        const earlier = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationMember);
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            const refused = await owner.client.post(path, {
                invitedEmail: 'again@example.com',
                role: AccountRole.OrganizationMember
            });

            expect(refused.status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect((await invitations().find()).map(({ id, status }) => [id, status])).toEqual([
            [earlier.id, InvitationStatus.Pending]
        ]);
        expect(await sendsFor(organizationID)).toHaveLength(1);

        const resent = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationMember);

        expect(await sendsFor(organizationID)).toHaveLength(2);
        expect((await invitations().findOneByOrFail({ id: earlier.id })).status).toBe(InvitationStatus.Revoked);
        expect((await invitations().findOneByOrFail({ id: resent.id })).status).toBe(InvitationStatus.Pending);
    });

    it('G24. records an acceptance, by token or by ID, beside the grant it causes, sharing the invitation ID', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const newcomer = await signedInCustomer(harness, 'newcomer@example.com');
        const existing = await signedInCustomer(harness, 'existing@example.com');
        const elsewhere = await createOrganization(admin, 'Elsewhere');

        await addMember(harness, existing.account.id, elsewhere, AccountRole.OrganizationMember);

        const byToken = await invite(
            harness,
            owner.client,
            path,
            newcomer.account.email,
            AccountRole.OrganizationMember
        );
        const byID = await invite(harness, owner.client, path, existing.account.email, AccountRole.OrganizationAdmin);

        expect((await newcomer.client.post('/invitation/accept', { invitationToken: byToken.token })).status).toBe(201);
        expect((await existing.client.post(`/invitation/${byID.id}/accept`)).status).toBe(201);

        expect(await acceptancesFor(organizationID)).toEqual([
            {
                actorId: newcomer.account.id,
                affectedAccountId: newcomer.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { invitationId: byToken.id, role: AccountRole.OrganizationMember },
                organizationId: organizationID,
                type: AuditEventType.OrganizationInvitationAccepted
            },
            {
                actorId: existing.account.id,
                affectedAccountId: existing.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { invitationId: byID.id, role: AccountRole.OrganizationAdmin },
                organizationId: organizationID,
                type: AuditEventType.OrganizationInvitationAccepted
            }
        ]);

        for (const [accepter, sent] of [
            [newcomer, byToken],
            [existing, byID]
        ] as const) {
            const [grant] = await grantsFor(organizationID, accepter.account.id);

            expect(grant.metadata).toMatchObject({ invitationId: sent.id });
            expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(InvitationStatus.Accepted);
        }

        expect(rolesIn(await whoAmI(newcomer.client))).toEqual({ [organizationID]: AccountRole.OrganizationMember });
    });

    it('G25. keeps the token and the email address out of the acceptance event', async () => {
        const { organizationID, owner, path } = await scene();
        const newcomer = await signedInCustomer(harness, 'newcomer@example.com');
        const sent = await invite(harness, owner.client, path, newcomer.account.email, AccountRole.OrganizationMember);

        await newcomer.client.post('/invitation/accept', { invitationToken: sent.token });

        const stored = JSON.stringify(await acceptancesFor(organizationID));

        expect(stored).toContain(sent.id);
        expect(stored).not.toContain(sent.token);
        expect(stored).not.toContain(newcomer.account.email);
    });

    it('G26. records only the acceptance when the account already belongs to the organization', async () => {
        const { organizationID, owner, path } = await scene();
        const member = await signedInCustomer(harness, 'member@example.com');
        const sent = await invite(harness, owner.client, path, member.account.email, AccountRole.OrganizationAdmin);

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);

        expect((await member.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(201);
        expect(await acceptancesFor(organizationID)).toHaveLength(1);
        expect(await grantsFor(organizationID, member.account.id)).toEqual([]);
        expect(rolesIn(await whoAmI(member.client))).toEqual({ [organizationID]: AccountRole.OrganizationMember });
    });

    it('G27. records one acceptance however many times it is made, in turn or at once', async () => {
        const { organizationID, owner, path } = await scene();
        const again = await signedInCustomer(harness, 'again@example.com');
        const racing = await signedInCustomer(harness, 'racing@example.com');
        const first = await invite(harness, owner.client, path, again.account.email, AccountRole.OrganizationMember);
        const second = await invite(harness, owner.client, path, racing.account.email, AccountRole.OrganizationMember);

        expect((await again.client.post('/invitation/accept', { invitationToken: first.token })).status).toBe(201);
        expect((await again.client.post('/invitation/accept', { invitationToken: first.token })).status).toBe(403);

        const answers = await Promise.all([
            racing.client.post(`/invitation/${second.id}/accept`),
            racing.client.post(`/invitation/${second.id}/accept`)
        ]);

        expect(answers.map(({ status }) => status).sort()).toEqual([201, 403]);

        const accepted = (await acceptancesFor(organizationID)).map(({ metadata }) => metadata.invitationId);

        expect(accepted.sort()).toEqual([first.id, second.id].sort());
        expect(await grantsFor(organizationID, racing.account.id)).toHaveLength(1);
    });

    it('G28. records no acceptance for a refused acceptance, or a platform invitation', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const invited = await signedInCustomer(harness, 'invited@example.com');
        const stranger = await signedInCustomer(harness, 'stranger@example.com');
        const sent = await invite(harness, owner.client, path, invited.account.email, AccountRole.OrganizationMember);

        expect((await stranger.client.post(`/invitation/${sent.id}/accept`)).status).toBe(403);
        expect((await harness.client().post(`/invitation/${sent.id}/accept`)).status).toBe(401);

        const agent = await signedInCustomer(harness, 'agent@example.com');
        const platform = await invite(harness, admin, '/invitation', agent.account.email, AccountRole.PlatformAgent);

        expect((await agent.client.post('/invitation/accept', { invitationToken: platform.token })).status).toBe(201);
        expect(await acceptancesFor(organizationID)).toEqual([]);
        expect(
            await harness.app
                .get(DataSource)
                .getRepository(AuditEvent)
                .countBy({ actorId: agent.account.id, type: AuditEventType.OrganizationInvitationAccepted })
        ).toBe(0);
    });

    it('G29. accepts nothing, and leaves the invitation pending, when the audit record cannot be written', async () => {
        const { organizationID, owner, path } = await scene();
        const newcomer = await signedInCustomer(harness, 'newcomer@example.com');
        const sent = await invite(harness, owner.client, path, newcomer.account.email, AccountRole.OrganizationMember);
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await newcomer.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(
                500
            );
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect((await whoAmI(newcomer.client)).membershipList).toEqual([]);
        expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(InvitationStatus.Pending);
        expect(await acceptancesFor(organizationID)).toEqual([]);
        expect(await grantsFor(organizationID, newcomer.account.id)).toEqual([]);

        expect((await newcomer.client.post('/invitation/accept', { invitationToken: sent.token })).status).toBe(201);
        expect(await acceptancesFor(organizationID)).toHaveLength(1);
        expect(await grantsFor(organizationID, newcomer.account.id)).toHaveLength(1);
    });

    it('G30. records each revocation, by an organization admin or a platform admin, with the invitation and role', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const first = await invite(harness, owner.client, path, 'first@example.com', AccountRole.OrganizationMember);
        const second = await invite(harness, owner.client, path, 'second@example.com', AccountRole.OrganizationAdmin);
        const [adminAccount] = await harness.app
            .get(DataSource)
            .query('SELECT "id" FROM "account" WHERE "email" = $1', ['root@example.com']);

        expect((await owner.client.post(`/invitation/${first.id}/revoke`)).status).toBe(201);
        expect((await admin.post(`/invitation/${second.id}/revoke`)).status).toBe(201);

        expect(await revocationsFor(organizationID)).toEqual([
            {
                actorId: owner.account.id,
                affectedAccountId: owner.account.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { invitationId: first.id, role: AccountRole.OrganizationMember },
                organizationId: organizationID,
                type: AuditEventType.OrganizationInvitationRevoked
            },
            {
                actorId: adminAccount.id,
                affectedAccountId: adminAccount.id,
                createdOn: expect.any(Date),
                id: expect.any(String),
                metadata: { invitationId: second.id, role: AccountRole.OrganizationAdmin },
                organizationId: organizationID,
                type: AuditEventType.OrganizationInvitationRevoked
            }
        ]);
    });

    it('G31. keeps the token and the email address out of the revocation event', async () => {
        const { organizationID, owner, path } = await scene();
        const sent = await invite(harness, owner.client, path, 'private@example.com', AccountRole.OrganizationMember);

        await owner.client.post(`/invitation/${sent.id}/revoke`);

        const stored = JSON.stringify(await revocationsFor(organizationID));

        expect(stored).toContain(sent.id);
        expect(stored).not.toContain(sent.token);
        expect(stored).not.toContain('private@example.com');
    });

    it('G32. refuses every use of a revoked invitation, and writes no acceptance or grant', async () => {
        const { organizationID, owner, path } = await scene();
        const invitee = await signedInCustomer(harness, 'invitee@example.com');
        const sent = await invite(harness, owner.client, path, invitee.account.email, AccountRole.OrganizationMember);

        expect((await owner.client.post(`/invitation/${sent.id}/revoke`)).status).toBe(201);

        const refusals = [
            await invitee.client.post('/invitation/accept', { invitationToken: sent.token }),
            await invitee.client.post(`/invitation/${sent.id}/accept`),
            await invitee.client.post(`/invitation/${sent.id}/decline`),
            await harness.client().post('/invitation/decline', { invitationToken: sent.token }),
            await harness.client().post('/invitation/preview', { invitationToken: sent.token })
        ];

        expect(refusals.map(({ status }) => status)).toEqual([403, 403, 403, 403, 403]);
        expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(InvitationStatus.Revoked);
        expect((await whoAmI(invitee.client)).membershipList).toEqual([]);
        expect(await acceptancesFor(organizationID)).toEqual([]);
        expect(await grantsFor(organizationID, invitee.account.id)).toEqual([]);
    });

    it('G33. records no revocation for one that is refused, repeated, or of a platform invitation', async () => {
        const { admin, organizationID, owner, path } = await scene();
        const member = await signedInCustomer(harness, 'member@example.com');
        const accepter = await signedInCustomer(harness, 'accepter@example.com');
        const pending = await invite(
            harness,
            owner.client,
            path,
            'pending@example.com',
            AccountRole.OrganizationMember
        );
        const taken = await invite(harness, owner.client, path, accepter.account.email, AccountRole.OrganizationMember);

        await addMember(harness, member.account.id, organizationID, AccountRole.OrganizationMember);
        await accepter.client.post('/invitation/accept', { invitationToken: taken.token });

        expect((await member.client.post(`/invitation/${pending.id}/revoke`)).status).toBe(403);
        expect((await harness.client().post(`/invitation/${pending.id}/revoke`)).status).toBe(401);
        expect((await owner.client.post(`/invitation/${taken.id}/revoke`)).status).toBe(403);
        expect((await owner.client.post(`/invitation/${unknownID}/revoke`)).status).toBe(404);
        expect(await revocationsFor(organizationID)).toEqual([]);

        expect((await owner.client.post(`/invitation/${pending.id}/revoke`)).status).toBe(201);
        expect((await owner.client.post(`/invitation/${pending.id}/revoke`)).status).toBe(403);
        expect(await revocationsFor(organizationID)).toHaveLength(1);

        const platform = await invite(harness, admin, '/invitation', 'agent@example.com', AccountRole.PlatformAgent);

        expect((await admin.post(`/invitation/${platform.id}/revoke`)).status).toBe(201);
        expect(await revocationsFor(organizationID)).toHaveLength(1);
        const late = await invite(harness, admin, path, 'late@example.com', AccountRole.OrganizationMember);

        expect((await owner.client.delete(`/organization/${organizationID}`)).status).toBe(200);
        expect((await owner.client.post(`/invitation/${late.id}/revoke`)).status).toBe(403);
        expect(await revocationsFor(organizationID)).toHaveLength(1);
    });

    it('G34. records the invitation a resend replaces as revoked, beside the send that replaced it', async () => {
        const { organizationID, owner, path } = await scene();
        const first = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationMember);
        const second = await invite(harness, owner.client, path, 'again@example.com', AccountRole.OrganizationAdmin);

        expect((await revocationsFor(organizationID)).map(({ actorId, metadata }) => [actorId, metadata])).toEqual([
            [owner.account.id, { invitationId: first.id, role: AccountRole.OrganizationMember }]
        ]);
        expect((await sendsFor(organizationID)).map(({ metadata }) => metadata.invitationId)).toEqual([
            first.id,
            second.id
        ]);
        expect((await invitations().findOneByOrFail({ id: first.id })).status).toBe(InvitationStatus.Revoked);
    });

    it('G35. gives one winner, and one event, when an accept and a revoke arrive at once', async () => {
        const { organizationID, owner, path } = await scene();
        const invitee = await signedInCustomer(harness, 'invitee@example.com');
        const sent = await invite(harness, owner.client, path, invitee.account.email, AccountRole.OrganizationMember);

        const answers = await Promise.all([
            invitee.client.post(`/invitation/${sent.id}/accept`),
            owner.client.post(`/invitation/${sent.id}/revoke`)
        ]);

        expect(answers.map(({ status }) => status).sort()).toEqual([201, 403]);

        const accepted = await acceptancesFor(organizationID);
        const revoked = await revocationsFor(organizationID);

        expect(accepted.length + revoked.length).toBe(1);
        expect((await whoAmI(invitee.client)).membershipList).toHaveLength(accepted.length);
        expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(
            accepted.length ? InvitationStatus.Accepted : InvitationStatus.Revoked
        );
    });

    it('G36. keeps the invitation pending, and acceptable, when the audit record cannot be written', async () => {
        const { organizationID, owner, path } = await scene();
        const invitee = await signedInCustomer(harness, 'invitee@example.com');
        const sent = await invite(harness, owner.client, path, invitee.account.email, AccountRole.OrganizationMember);
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            expect((await owner.client.post(`/invitation/${sent.id}/revoke`)).status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect((await invitations().findOneByOrFail({ id: sent.id })).status).toBe(InvitationStatus.Pending);
        expect(await revocationsFor(organizationID)).toEqual([]);

        expect((await owner.client.post(`/invitation/${sent.id}/revoke`)).status).toBe(201);
        expect(await revocationsFor(organizationID)).toHaveLength(1);
        expect((await invitee.client.post(`/invitation/${sent.id}/accept`)).status).toBe(403);
    });
});
