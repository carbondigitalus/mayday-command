// NPM Modules
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { In, IsNull, MoreThan, Not } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import InvitationStatus from '@mayday-command/utils/enums/InvitationStatus.enum';

// Custom Modules
import AccountService from 'src/account/account.service';
import AuditService from 'src/audit/audit.service';
import AuthService from 'src/auth/auth.service';
import Account from 'src/database/account.entity';
import Invitation from 'src/database/invitation.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import EmailService from 'src/email/email.service';
import InvitationService from 'src/invitation/invitation.service';
import deactivatedOrganizationMessage from 'src/utils/constants/deactivated-organization';
import LoggerService from 'src/logger/logger.service';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';
import EmailJob from 'src/utils/enums/EmailJob.enum';

describe('InvitationService', () => {
    let service: InvitationService;
    let invitationRepository: {
        create: jest.Mock;
        save: jest.Mock;
        find: jest.Mock;
        findOne: jest.Mock;
        manager: { transaction: jest.Mock };
        preload: jest.Mock;
        update: jest.Mock;
    };
    let accountRepository: { exists: jest.Mock; findOne: jest.Mock };
    let organizationRepository: { findOne: jest.Mock };
    let membershipRepository: { exists: jest.Mock };
    let accountService: { addToOrganization: jest.Mock; assignRole: jest.Mock };
    let authService: {
        generateTokenInvitation: jest.Mock;
        decodeTokenInvitation: jest.Mock;
    };
    let manager: { find: jest.Mock; findOne: jest.Mock; save: jest.Mock; update: jest.Mock };
    let auditService: { record: jest.Mock };
    let emailService: { queue: jest.Mock };
    let logger: { debug: jest.Mock; warn: jest.Mock };

    beforeEach(async () => {
        jest.clearAllMocks();

        invitationRepository = {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            preload: jest.fn(),
            manager: {
                transaction: jest.fn((work: (transactionManager: typeof manager) => Promise<unknown>) => work(manager))
            },
            update: jest.fn()
        };
        accountRepository = { exists: jest.fn().mockResolvedValue(false), findOne: jest.fn() };
        organizationRepository = { findOne: jest.fn() };
        membershipRepository = { exists: jest.fn().mockResolvedValue(false) };
        accountService = { addToOrganization: jest.fn(), assignRole: jest.fn() };
        authService = {
            generateTokenInvitation: jest.fn(),
            decodeTokenInvitation: jest.fn()
        };
        auditService = { record: jest.fn() };
        manager = {
            find: jest.fn(),
            findOne: jest.fn().mockResolvedValue({ id: 'invite-1', status: InvitationStatus.Pending }),
            save: jest.fn(),
            update: jest.fn()
        };
        emailService = { queue: jest.fn() };
        logger = { debug: jest.fn(), warn: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                InvitationService,
                {
                    provide: getRepositoryToken(Invitation),
                    useValue: invitationRepository
                },
                {
                    provide: getRepositoryToken(Account),
                    useValue: accountRepository
                },
                {
                    provide: getRepositoryToken(Organization),
                    useValue: organizationRepository
                },
                { provide: getRepositoryToken(Membership), useValue: membershipRepository },
                { provide: AccountService, useValue: accountService },
                { provide: AuditService, useValue: auditService },
                { provide: AuthService, useValue: authService },
                { provide: EmailService, useValue: emailService },
                { provide: LoggerService, useValue: logger }
            ]
        }).compile();

        service = module.get(InvitationService);
    });

    describe('create', () => {
        beforeEach(() => {
            manager.find.mockResolvedValue([]);
            invitationRepository.create.mockImplementation((data: object) => data);
            manager.save.mockResolvedValue({ id: 'invite-1', invitedEmail: 'a@b.com' });
            authService.generateTokenInvitation.mockResolvedValue({ invitationToken: 'signed-token' });
        });

        it('refuses to invite an existing member of the organization (409)', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1', isActive: true });
            membershipRepository.exists.mockResolvedValue(true);

            await expect(
                service.create('acc-1', { invitedEmail: 'A@B.com', role: AccountRole.OrganizationMember }, 'org-1')
            ).rejects.toThrow(new ConflictException('That person is already a member of this organization.'));
            expect(membershipRepository.exists).toHaveBeenCalledWith({
                where: { account: { email: 'a@b.com' }, organization: { id: 'org-1' } }
            });
            expect(manager.save).not.toHaveBeenCalled();
        });

        it('refuses a platform invitation to an account that already has a role (409)', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });
            accountRepository.exists.mockResolvedValue(true);

            await expect(
                service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.PlatformAgent })
            ).rejects.toThrow(ConflictException);
            expect(accountRepository.exists).toHaveBeenCalledWith({
                where: { email: 'a@b.com', role: Not(IsNull()) }
            });
        });

        it('revokes a still-pending invitation for the same email and organization before sending a new one', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1', isActive: true });
            manager.find.mockResolvedValue([{ id: 'old-invite', role: AccountRole.OrganizationAdmin }]);

            await service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.OrganizationMember }, 'org-1');

            expect(manager.find).toHaveBeenCalledWith(Invitation, {
                where: { invitedEmail: 'a@b.com', organization: { id: 'org-1' }, status: InvitationStatus.Pending },
                select: { id: true, role: true }
            });
            expect(auditService.record).toHaveBeenCalledWith(manager, {
                actorId: 'acc-1',
                affectedAccountId: 'acc-1',
                metadata: { invitationId: 'old-invite', role: AccountRole.OrganizationAdmin },
                organizationId: 'org-1',
                type: AuditEventType.OrganizationInvitationRevoked
            });
            expect(manager.update).toHaveBeenCalledWith(
                Invitation,
                { id: In(['old-invite']) },
                { status: InvitationStatus.Revoked }
            );
            expect(manager.save).toHaveBeenCalled();
        });

        it('looks for a pending platform invitation with no organization', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });

            await service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.PlatformAgent });

            expect(manager.find).toHaveBeenCalledWith(
                Invitation,
                expect.objectContaining({ where: expect.objectContaining({ organization: IsNull() }) })
            );
            expect(manager.update).not.toHaveBeenCalled();
        });

        it('throws NotFoundException when the inviting account does not exist', async () => {
            accountRepository.findOne.mockResolvedValue(null);

            await expect(
                service.create('acc-1', {
                    invitedEmail: 'a@b.com',
                    role: AccountRole.PlatformAgent
                })
            ).rejects.toThrow(NotFoundException);
        });

        it('refuses an organization invitation that offers a platform role (400)', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });

            await expect(
                service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.PlatformAdmin }, 'org-1')
            ).rejects.toThrow(new BadRequestException('An organization invitation must offer an organization role.'));
            expect(invitationRepository.create).not.toHaveBeenCalled();
        });

        it('refuses a platform invitation that offers an organization role (400)', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });

            await expect(
                service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.OrganizationMember })
            ).rejects.toThrow(new BadRequestException('A platform invitation must offer a platform role.'));
            expect(invitationRepository.create).not.toHaveBeenCalled();
        });

        it('throws NotFoundException when organizationID is given but not found', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });
            organizationRepository.findOne.mockResolvedValue(null);

            await expect(
                service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.OrganizationMember }, 'org-1')
            ).rejects.toThrow(NotFoundException);
        });

        it('creates an organization-scoped invitation when organizationID resolves', async () => {
            const organization = { id: 'org-1', isActive: true } as Organization;
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });
            organizationRepository.findOne.mockResolvedValue(organization);
            invitationRepository.create.mockReturnValue({
                invitedEmail: 'a@b.com'
            });
            manager.save.mockResolvedValue({
                id: 'invite-1',
                invitedEmail: 'a@b.com'
            });
            authService.generateTokenInvitation.mockResolvedValue({
                invitationToken: 'signed-token'
            });

            await service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.OrganizationMember }, 'org-1');

            expect(invitationRepository.create).toHaveBeenCalledWith(
                expect.objectContaining({ organization, role: AccountRole.OrganizationMember })
            );
        });

        it('creates the invitation and emails the token, without returning it', async () => {
            accountRepository.findOne.mockResolvedValue({
                id: 'acc-1',
                firstName: 'Jane',
                lastName: 'Doe'
            });
            invitationRepository.create.mockReturnValue({
                invitedEmail: 'a@b.com'
            });
            manager.save.mockResolvedValue({
                id: 'invite-1',
                invitedEmail: 'a@b.com'
            });
            authService.generateTokenInvitation.mockResolvedValue({
                invitationToken: 'signed-token'
            });

            const result = await service.create('acc-1', {
                invitedEmail: 'A@B.com',
                role: AccountRole.PlatformAgent
            });

            expect(invitationRepository.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    invitedEmail: 'a@b.com',
                    role: AccountRole.PlatformAgent,
                    status: InvitationStatus.Pending
                })
            );
            const [{ expiresAt }] = invitationRepository.create.mock.calls[0] as [{ expiresAt: Date }];
            expect(authService.generateTokenInvitation).toHaveBeenCalledWith('invite-1', expiresAt);
            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.Invitation, {
                expiresAt: expiresAt.toISOString(),
                invitationToken: 'signed-token',
                inviterName: 'Jane Doe',
                organizationName: undefined,
                recipient: { address: 'a@b.com' },
                role: AccountRole.PlatformAgent
            });
            expect(result).toEqual({ invitation: { id: 'invite-1', invitedEmail: 'a@b.com' } });
            expect(JSON.stringify(result)).not.toContain('signed-token');
        });

        describe('the audit history', () => {
            const organization = { id: 'org-1', isActive: true } as Organization;
            const data = { invitedEmail: 'a@b.com', role: AccountRole.OrganizationAdmin };

            beforeEach(() => {
                accountRepository.findOne.mockResolvedValue({ id: 'acc-1', firstName: 'Jane', lastName: 'Doe' });
                organizationRepository.findOne.mockResolvedValue(organization);
                manager.save.mockResolvedValue({ id: 'invite-1', invitedEmail: 'a@b.com' });
            });

            it('records an organization send in the transaction, after the save and before the email is queued', async () => {
                await service.create('acc-1', data, 'org-1');

                expect(auditService.record).toHaveBeenCalledWith(manager, {
                    actorId: 'acc-1',
                    affectedAccountId: 'acc-1',
                    metadata: { invitationId: 'invite-1', role: AccountRole.OrganizationAdmin },
                    organizationId: 'org-1',
                    type: AuditEventType.OrganizationInvitationSent
                });
                expect(manager.save.mock.invocationCallOrder[0]).toBeLessThan(
                    auditService.record.mock.invocationCallOrder[0]
                );
                expect(auditService.record.mock.invocationCallOrder[0]).toBeLessThan(
                    emailService.queue.mock.invocationCallOrder[0]
                );
            });

            it('keeps the token and the email address out of the event', async () => {
                await service.create('acc-1', data, 'org-1');

                const recorded = JSON.stringify(auditService.record.mock.calls[0][1]);

                expect(recorded).not.toContain('signed-token');
                expect(recorded).not.toContain('a@b.com');
            });

            it('records one revocation for each organization invitation a resend replaces, before the new send', async () => {
                manager.find.mockResolvedValue([
                    { id: 'old-1', role: AccountRole.OrganizationMember },
                    { id: 'old-2', role: AccountRole.OrganizationAdmin }
                ]);

                await service.create('acc-1', data, 'org-1');

                const types = auditService.record.mock.calls.map(([, recorded]) => recorded.type);

                expect(types).toEqual([
                    AuditEventType.OrganizationInvitationRevoked,
                    AuditEventType.OrganizationInvitationRevoked,
                    AuditEventType.OrganizationInvitationSent
                ]);
                expect(auditService.record.mock.calls.map(([, recorded]) => recorded.metadata.invitationId)).toEqual([
                    'old-1',
                    'old-2',
                    'invite-1'
                ]);
            });

            it('records nothing for the platform invitation a resend replaces', async () => {
                manager.find.mockResolvedValue([{ id: 'old-1', role: AccountRole.PlatformAgent }]);

                await service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.PlatformAgent });

                expect(manager.update).toHaveBeenCalled();
                expect(auditService.record).not.toHaveBeenCalled();
            });

            it('records nothing for a platform invitation', async () => {
                await service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.PlatformAgent });

                expect(auditService.record).not.toHaveBeenCalled();
                expect(emailService.queue).toHaveBeenCalled();
            });

            it.each([
                ['an unknown account', () => accountRepository.findOne.mockResolvedValue(null)],
                ['an unknown organization', () => organizationRepository.findOne.mockResolvedValue(null)],
                [
                    'a deactivated organization',
                    () => organizationRepository.findOne.mockResolvedValue({ id: 'org-1', isActive: false })
                ],
                ['an existing member', () => membershipRepository.exists.mockResolvedValue(true)]
            ])('records and queues nothing for %s', async (_name, arrange) => {
                arrange();

                await expect(service.create('acc-1', data, 'org-1')).rejects.toThrow();
                expect(auditService.record).not.toHaveBeenCalled();
                expect(emailService.queue).not.toHaveBeenCalled();
            });

            it('rejects the call, and queues nothing, when the audit write fails', async () => {
                const failure = new Error('audit failed');

                auditService.record.mockRejectedValue(failure);

                await expect(service.create('acc-1', data, 'org-1')).rejects.toBe(failure);
                expect(authService.generateTokenInvitation).not.toHaveBeenCalled();
                expect(emailService.queue).not.toHaveBeenCalled();
            });
        });
    });

    describe('a deactivated organization', () => {
        const closed = { id: 'org-1', isActive: false };
        const refusal = new ForbiddenException(deactivatedOrganizationMessage);
        const pending = {
            expiresAt: new Date(Date.now() + 60_000),
            id: 'invite-1',
            invitedEmail: 'a@b.com',
            organization: closed,
            role: AccountRole.OrganizationMember,
            status: InvitationStatus.Pending
        };

        it('gets no new invitations', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1' });
            organizationRepository.findOne.mockResolvedValue(closed);

            await expect(
                service.create('acc-1', { invitedEmail: 'a@b.com', role: AccountRole.OrganizationMember }, 'org-1')
            ).rejects.toThrow(refusal);
            expect(manager.save).not.toHaveBeenCalled();
        });

        it('can’t be joined', async () => {
            invitationRepository.findOne.mockResolvedValue(pending);
            accountRepository.findOne.mockResolvedValue({ email: 'a@b.com', id: 'acc-1' });

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow(refusal);
            expect(accountService.addToOrganization).not.toHaveBeenCalled();
            expect(accountService.assignRole).not.toHaveBeenCalled();
        });

        it('doesn’t let its admin revoke an invitation', async () => {
            invitationRepository.findOne.mockResolvedValue(pending);
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role: null });
            membershipRepository.exists.mockResolvedValue(true);

            await expect(service.revoke('invite-1', 'acc-1')).rejects.toThrow(refusal);
            expect(invitationRepository.save).not.toHaveBeenCalled();
        });
    });

    describe('accept', () => {
        const decodedToken = { sub: 'invite-1', email: 'a@b.com' };

        it('throws NotFoundException when the invitation does not exist', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue(null);

            await expect(service.accept('token', 'acc-1')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the invitation is not pending', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            await expect(service.accept('token', 'acc-1')).rejects.toThrow(ForbiddenException);
        });

        it('throws NotFoundException when the accepting account does not exist', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com'
            });
            accountRepository.findOne.mockResolvedValue(null);

            await expect(service.accept('token', 'acc-1')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the account email does not match the invite', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com'
            });
            accountRepository.findOne.mockResolvedValue({
                id: 'acc-1',
                email: 'someone-else@b.com'
            });

            await expect(service.accept('token', 'acc-1')).rejects.toThrow(ForbiddenException);
        });

        it('joins the organization, offers the role, and marks the invitation Accepted', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com',
                role: AccountRole.OrganizationMember,
                organization: { id: 'org-1', isActive: true },
                invitedBy: { id: 'inviter-1' }
            });
            accountRepository.findOne.mockResolvedValue({
                id: 'acc-1',
                email: 'a@b.com'
            });
            invitationRepository.preload.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });
            invitationRepository.save.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            const result = await service.accept('token', 'acc-1');

            expect(accountService.addToOrganization).toHaveBeenCalledWith(
                'acc-1',
                AccountRole.OrganizationMember,
                'org-1',
                { actorID: 'acc-1', invitationID: 'invite-1', source: AuditGrantSource.Invitation },
                manager
            );
            expect(manager.findOne).toHaveBeenCalledWith(Invitation, {
                lock: { mode: 'pessimistic_write' },
                where: { id: 'invite-1' }
            });
            expect(manager.update).toHaveBeenCalledWith(Invitation, 'invite-1', { status: InvitationStatus.Accepted });
            expect(auditService.record).toHaveBeenCalledWith(manager, {
                actorId: 'acc-1',
                affectedAccountId: 'acc-1',
                metadata: { invitationId: 'invite-1', role: AccountRole.OrganizationMember },
                organizationId: 'org-1',
                type: AuditEventType.OrganizationInvitationAccepted
            });
            expect(accountService.addToOrganization.mock.invocationCallOrder[0]).toBeLessThan(
                manager.update.mock.invocationCallOrder[0]
            );
            expect(manager.update.mock.invocationCallOrder[0]).toBeLessThan(
                auditService.record.mock.invocationCallOrder[0]
            );
            expect(invitationRepository.preload).not.toHaveBeenCalled();
            expect(accountService.assignRole).not.toHaveBeenCalled();
            expect(result).toEqual({ status: InvitationStatus.Accepted });
        });

        it('gives a platform invitation its role, with no membership or audit details', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-2',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com',
                role: AccountRole.PlatformAgent,
                organization: null,
                invitedBy: { id: 'inviter-1' }
            });
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', email: 'a@b.com' });
            invitationRepository.preload.mockResolvedValue({ id: 'invite-2', status: InvitationStatus.Accepted });
            invitationRepository.save.mockResolvedValue({ id: 'invite-2', status: InvitationStatus.Accepted });

            await service.accept('token', 'acc-1');

            expect(accountService.assignRole).toHaveBeenCalledWith('acc-1', AccountRole.PlatformAgent, 'acc-1');
            expect(accountService.addToOrganization).not.toHaveBeenCalled();
        });
    });

    describe('preview', () => {
        const decodedToken = { sub: 'invite-1', email: 'a@b.com' };

        it('throws NotFoundException when the invitation does not exist', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue(null);

            await expect(service.preview('token')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the invitation is not pending', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            await expect(service.preview('token')).rejects.toThrow(ForbiddenException);
        });

        it('returns the public-safe invitation details', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com',
                role: AccountRole.OrganizationMember,
                organization: { name: 'Acme Org' },
                invitedBy: { firstName: 'Jane', lastName: 'Doe' }
            });

            const result = await service.preview('token');

            expect(result).toEqual({
                inviterFirstName: 'Jane',
                inviterLastName: 'Doe',
                role: AccountRole.OrganizationMember,
                organizationName: 'Acme Org',
                invitedEmail: 'a@b.com'
            });
        });

        it('omits organizationName for a platform invitation', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com',
                role: AccountRole.PlatformAgent,
                organization: undefined,
                invitedBy: { firstName: 'Jane', lastName: 'Doe' }
            });

            const result = await service.preview('token');

            expect(result.organizationName).toBeUndefined();
        });
    });

    describe('decline', () => {
        const decodedToken = { sub: 'invite-1', email: 'a@b.com' };

        it('throws NotFoundException when the invitation does not exist', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue(null);

            await expect(service.decline('token')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the invitation is not pending', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            await expect(service.decline('token')).rejects.toThrow(ForbiddenException);
        });

        it('marks the invitation Declined on success', async () => {
            authService.decodeTokenInvitation.mockResolvedValue(decodedToken);
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com',
                role: AccountRole.OrganizationMember,
                organization: { id: 'org-1', isActive: true },
                invitedBy: { id: 'inviter-1' }
            });
            invitationRepository.preload.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Declined
            });
            invitationRepository.save.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Declined
            });

            const result = await service.decline('token');

            expect(invitationRepository.preload).toHaveBeenCalledWith({
                id: 'invite-1',
                status: InvitationStatus.Declined
            });
            expect(invitationRepository.save).toHaveBeenCalledWith({
                id: 'invite-1',
                status: InvitationStatus.Declined
            });
            expect(result).toEqual({ status: InvitationStatus.Declined });
        });
    });

    describe('readOrganizationAll', () => {
        it('returns the pending invitations for the organization', async () => {
            const invitationList = [{ id: 'invite-1' }];
            invitationRepository.find.mockResolvedValue(invitationList);

            const result = await service.readOrganizationAll('org-1');

            expect(invitationRepository.find).toHaveBeenCalledWith({
                where: {
                    expiresAt: MoreThan(expect.any(Date)),
                    organization: { id: 'org-1' },
                    status: InvitationStatus.Pending
                },
                relations: { invitedBy: true },
                select: expect.objectContaining({ invitedBy: { firstName: true, id: true, lastName: true } })
            });
            expect(result).toEqual(invitationList);
        });
    });

    describe('revoke', () => {
        it('throws NotFoundException when the invitation does not exist', async () => {
            invitationRepository.findOne.mockResolvedValue(null);

            await expect(service.revoke('invite-1', 'acc-1')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the invitation is not pending', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            await expect(service.revoke('invite-1', 'acc-1')).rejects.toThrow(ForbiddenException);
        });

        it('throws ForbiddenException for an organization:admin who does not belong to the organization', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                organization: { id: 'org-1' }
            });
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role: AccountRole.OrganizationAdmin });

            await expect(service.revoke('invite-1', 'acc-1')).rejects.toThrow(ForbiddenException);
            expect(membershipRepository.exists).toHaveBeenCalledWith({
                where: {
                    account: { id: 'acc-1' },
                    organization: { id: 'org-1' },
                    role: AccountRole.OrganizationAdmin
                }
            });
        });

        it('lets an organization:admin revoke an invitation for an organization they belong to', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                organization: { id: 'org-1', isActive: true },
                role: AccountRole.OrganizationMember
            });
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role: AccountRole.OrganizationAdmin });
            membershipRepository.exists.mockResolvedValue(true);

            const result = await service.revoke('invite-1', 'acc-1');

            expect(manager.findOne).toHaveBeenCalledWith(Invitation, {
                lock: { mode: 'pessimistic_write' },
                where: { id: 'invite-1' }
            });
            expect(manager.update).toHaveBeenCalledWith(Invitation, 'invite-1', { status: InvitationStatus.Revoked });
            expect(auditService.record).toHaveBeenCalledWith(manager, {
                actorId: 'acc-1',
                affectedAccountId: 'acc-1',
                metadata: { invitationId: 'invite-1', role: AccountRole.OrganizationMember },
                organizationId: 'org-1',
                type: AuditEventType.OrganizationInvitationRevoked
            });
            expect(manager.update.mock.invocationCallOrder[0]).toBeLessThan(
                auditService.record.mock.invocationCallOrder[0]
            );
            expect(invitationRepository.preload).not.toHaveBeenCalled();
            expect(result).toEqual({ status: InvitationStatus.Revoked });
        });

        describe('refusals and failures', () => {
            const pending = {
                id: 'invite-1',
                organization: { id: 'org-1', isActive: true },
                role: AccountRole.OrganizationMember,
                status: InvitationStatus.Pending
            };

            beforeEach(() => {
                invitationRepository.findOne.mockResolvedValue(pending);
                accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role: AccountRole.OrganizationAdmin });
                membershipRepository.exists.mockResolvedValue(true);
            });

            it.each([
                ['an unknown invitation', () => invitationRepository.findOne.mockResolvedValue(null)],
                [
                    'an invitation that is not pending',
                    () =>
                        invitationRepository.findOne.mockResolvedValue({
                            ...pending,
                            status: InvitationStatus.Accepted
                        })
                ],
                ['a caller who is not an admin of it', () => membershipRepository.exists.mockResolvedValue(false)],
                [
                    'a deactivated organization',
                    () =>
                        invitationRepository.findOne.mockResolvedValue({
                            ...pending,
                            organization: { id: 'org-1', isActive: false }
                        })
                ]
            ])('writes and records nothing for %s', async (_name, arrange) => {
                arrange();

                await expect(service.revoke('invite-1', 'acc-1')).rejects.toThrow();
                expect(manager.update).not.toHaveBeenCalled();
                expect(auditService.record).not.toHaveBeenCalled();
            });

            it('refuses an invitation that stopped being pending while it was being revoked', async () => {
                manager.findOne.mockResolvedValue({ id: 'invite-1', status: InvitationStatus.Accepted });

                await expect(service.revoke('invite-1', 'acc-1')).rejects.toThrow(
                    new ForbiddenException('This invitation is no longer valid.')
                );
                expect(manager.update).not.toHaveBeenCalled();
                expect(auditService.record).not.toHaveBeenCalled();
            });

            it('rejects the revocation when the audit write fails', async () => {
                const failure = new Error('audit failed');

                auditService.record.mockRejectedValue(failure);

                await expect(service.revoke('invite-1', 'acc-1')).rejects.toBe(failure);
            });
        });

        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
            'lets a %s revoke a platform invitation with no organization',
            async (role) => {
                invitationRepository.findOne.mockResolvedValue({
                    id: 'invite-1',
                    status: InvitationStatus.Pending,
                    organization: undefined
                });
                accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role });

                const result = await service.revoke('invite-1', 'acc-1');

                expect(membershipRepository.exists).not.toHaveBeenCalled();
                expect(manager.update).toHaveBeenCalledWith(Invitation, 'invite-1', {
                    status: InvitationStatus.Revoked
                });
                expect(auditService.record).not.toHaveBeenCalled();
                expect(result).toEqual({ status: InvitationStatus.Revoked });
            }
        );
    });

    describe('expiry', () => {
        const expired = {
            id: 'invite-1',
            status: InvitationStatus.Pending,
            invitedEmail: 'a@b.com',
            expiresAt: new Date(Date.now() - 1000),
            organization: { id: 'org-1', isActive: true },
            invitedBy: { id: 'inviter-1' }
        };

        it('refuses an expired invitation by ID, and marks it Expired', async () => {
            invitationRepository.findOne.mockResolvedValue(expired);

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow(
                new ForbiddenException('This invitation has expired. Please request a new one.')
            );
            expect(invitationRepository.update).toHaveBeenCalledWith('invite-1', { status: InvitationStatus.Expired });
            expect(accountService.addToOrganization).not.toHaveBeenCalled();
            expect(accountService.assignRole).not.toHaveBeenCalled();
        });

        it('refuses an expired invitation by token too', async () => {
            authService.decodeTokenInvitation.mockResolvedValue({ sub: 'invite-1' });
            invitationRepository.findOne.mockResolvedValue(expired);

            await expect(service.accept('token', 'acc-1')).rejects.toThrow(ForbiddenException);
            expect(accountService.addToOrganization).not.toHaveBeenCalled();
            expect(accountService.assignRole).not.toHaveBeenCalled();
        });

        it('refuses to decline an expired invitation by ID', async () => {
            invitationRepository.findOne.mockResolvedValue(expired);

            await expect(service.declineInviteByID('invite-1', 'acc-1')).rejects.toThrow(ForbiddenException);
            expect(invitationRepository.preload).not.toHaveBeenCalled();
        });

        it('accepts an invitation that has not expired yet', async () => {
            invitationRepository.findOne.mockResolvedValue({ ...expired, expiresAt: new Date(Date.now() + 60_000) });
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', email: 'a@b.com' });
            invitationRepository.preload.mockResolvedValue({ id: 'invite-1' });

            await service.acceptInviteByID('invite-1', 'acc-1');

            expect(invitationRepository.update).not.toHaveBeenCalled();
            expect(accountService.addToOrganization).toHaveBeenCalled();
        });
    });

    describe('readAccountAll', () => {
        it("returns the signed-in account's pending invitations by its email, without looking it up again", async () => {
            const invitationList = [{ id: 'invite-1' }];
            invitationRepository.find.mockResolvedValue(invitationList);

            const result = await service.readAccountAll({ id: 'acc-1', email: 'a@b.com' } as Account);

            expect(invitationRepository.find).toHaveBeenCalledWith({
                where: {
                    expiresAt: MoreThan(expect.any(Date)),
                    invitedEmail: 'a@b.com',
                    status: InvitationStatus.Pending
                },
                relations: { invitedBy: true, organization: true },
                select: expect.objectContaining({ invitedBy: { firstName: true, id: true, lastName: true } })
            });
            expect(accountRepository.findOne).not.toHaveBeenCalled();
            expect(result).toEqual(invitationList);
        });
    });

    describe('accepting an organization invitation, in the audit history', () => {
        const pending = {
            id: 'invite-1',
            invitedEmail: 'a@b.com',
            organization: { id: 'org-1', isActive: true },
            role: AccountRole.OrganizationAdmin,
            status: InvitationStatus.Pending
        };

        beforeEach(() => {
            invitationRepository.findOne.mockResolvedValue(pending);
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', email: 'a@b.com' });
        });

        it('keeps the token and the email address out of the event', async () => {
            await service.acceptInviteByID('invite-1', 'acc-1');

            const recorded = JSON.stringify(auditService.record.mock.calls[0][1]);

            expect(recorded).not.toContain('a@b.com');
        });

        it('refuses an invitation that stopped being pending while it was being accepted, writing nothing', async () => {
            manager.findOne.mockResolvedValue({ id: 'invite-1', status: InvitationStatus.Accepted });

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow(
                new ForbiddenException('This invitation is no longer valid.')
            );
            expect(accountService.addToOrganization).not.toHaveBeenCalled();
            expect(manager.update).not.toHaveBeenCalled();
            expect(auditService.record).not.toHaveBeenCalled();
        });

        it('records nothing for a platform invitation', async () => {
            invitationRepository.findOne.mockResolvedValue({
                ...pending,
                organization: null,
                role: AccountRole.PlatformAgent
            });
            invitationRepository.preload.mockResolvedValue({ id: 'invite-1' });

            await service.acceptInviteByID('invite-1', 'acc-1');

            expect(accountService.assignRole).toHaveBeenCalledWith('acc-1', AccountRole.PlatformAgent, 'acc-1');
            expect(auditService.record).not.toHaveBeenCalled();
        });

        it.each([
            ['a different email', () => accountRepository.findOne.mockResolvedValue({ id: 'acc-1', email: 'x@b.com' })],
            ['an unknown account', () => accountRepository.findOne.mockResolvedValue(null)],
            [
                'a deactivated organization',
                () =>
                    invitationRepository.findOne.mockResolvedValue({
                        ...pending,
                        organization: { id: 'org-1', isActive: false }
                    })
            ],
            [
                'an expired invitation',
                () => invitationRepository.findOne.mockResolvedValue({ ...pending, expiresAt: new Date(0) })
            ],
            ['an unknown invitation', () => invitationRepository.findOne.mockResolvedValue(null)]
        ])('writes and records nothing for %s', async (_name, arrange) => {
            arrange();

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow();
            expect(accountService.addToOrganization).not.toHaveBeenCalled();
            expect(manager.update).not.toHaveBeenCalled();
            expect(auditService.record).not.toHaveBeenCalled();
        });

        it('rejects the acceptance when the audit write fails', async () => {
            const failure = new Error('audit failed');

            auditService.record.mockRejectedValue(failure);

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toBe(failure);
        });
    });

    describe('acceptInviteByID', () => {
        it('throws NotFoundException when the invitation does not exist', async () => {
            invitationRepository.findOne.mockResolvedValue(null);

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the invitation is not pending', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow(ForbiddenException);
        });

        it('throws NotFoundException when the accepting account does not exist', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com'
            });
            accountRepository.findOne.mockResolvedValue(null);

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the account email does not match the invite', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com'
            });
            accountRepository.findOne.mockResolvedValue({
                id: 'acc-1',
                email: 'someone-else@b.com'
            });

            await expect(service.acceptInviteByID('invite-1', 'acc-1')).rejects.toThrow(ForbiddenException);
        });

        it('joins the organization, offers the role, and marks the invitation Accepted', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com',
                role: AccountRole.OrganizationMember,
                organization: { id: 'org-1', isActive: true },
                invitedBy: { id: 'inviter-1' }
            });
            accountRepository.findOne.mockResolvedValue({
                id: 'acc-1',
                email: 'a@b.com'
            });
            invitationRepository.preload.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });
            invitationRepository.save.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            const result = await service.acceptInviteByID('invite-1', 'acc-1');

            expect(accountService.addToOrganization).toHaveBeenCalledWith(
                'acc-1',
                AccountRole.OrganizationMember,
                'org-1',
                { actorID: 'acc-1', invitationID: 'invite-1', source: AuditGrantSource.Invitation },
                manager
            );
            expect(manager.findOne).toHaveBeenCalledWith(Invitation, {
                lock: { mode: 'pessimistic_write' },
                where: { id: 'invite-1' }
            });
            expect(manager.update).toHaveBeenCalledWith(Invitation, 'invite-1', { status: InvitationStatus.Accepted });
            expect(auditService.record).toHaveBeenCalledWith(manager, {
                actorId: 'acc-1',
                affectedAccountId: 'acc-1',
                metadata: { invitationId: 'invite-1', role: AccountRole.OrganizationMember },
                organizationId: 'org-1',
                type: AuditEventType.OrganizationInvitationAccepted
            });
            expect(accountService.addToOrganization.mock.invocationCallOrder[0]).toBeLessThan(
                manager.update.mock.invocationCallOrder[0]
            );
            expect(manager.update.mock.invocationCallOrder[0]).toBeLessThan(
                auditService.record.mock.invocationCallOrder[0]
            );
            expect(invitationRepository.preload).not.toHaveBeenCalled();
            expect(accountService.assignRole).not.toHaveBeenCalled();
            expect(result).toEqual({ status: InvitationStatus.Accepted });
        });
    });

    describe('declineInviteByID', () => {
        it('throws NotFoundException when the invitation does not exist', async () => {
            invitationRepository.findOne.mockResolvedValue(null);

            await expect(service.declineInviteByID('invite-1', 'acc-1')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the invitation is not pending', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Accepted
            });

            await expect(service.declineInviteByID('invite-1', 'acc-1')).rejects.toThrow(ForbiddenException);
        });

        it('throws NotFoundException when the requesting account does not exist', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com'
            });
            accountRepository.findOne.mockResolvedValue(null);

            await expect(service.declineInviteByID('invite-1', 'acc-1')).rejects.toThrow(NotFoundException);
        });

        it('throws ForbiddenException when the account email does not match the invite', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com'
            });
            accountRepository.findOne.mockResolvedValue({
                id: 'acc-1',
                email: 'someone-else@b.com'
            });

            await expect(service.declineInviteByID('invite-1', 'acc-1')).rejects.toThrow(ForbiddenException);
        });

        it('marks the invitation Declined on success', async () => {
            invitationRepository.findOne.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Pending,
                invitedEmail: 'a@b.com'
            });
            accountRepository.findOne.mockResolvedValue({
                id: 'acc-1',
                email: 'a@b.com'
            });
            invitationRepository.preload.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Declined
            });
            invitationRepository.save.mockResolvedValue({
                id: 'invite-1',
                status: InvitationStatus.Declined
            });

            const result = await service.declineInviteByID('invite-1', 'acc-1');

            expect(invitationRepository.preload).toHaveBeenCalledWith({
                id: 'invite-1',
                status: InvitationStatus.Declined
            });
            expect(result).toEqual({ status: InvitationStatus.Declined });
        });
    });
});
