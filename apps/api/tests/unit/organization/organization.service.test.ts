// NPM Modules
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import OrganizationService from 'src/organization/organization.service';
import OrganizationUpdateDTO from 'src/organization/dto/update.dto';
import AccountService from 'src/account/account.service';
import AssetsService from 'src/assets/assets.service';
import AuditService from 'src/audit/audit.service';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import LoggerService from 'src/logger/logger.service';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';

describe('OrganizationService', () => {
    let service: OrganizationService;
    let organizationRepository: {
        create: jest.Mock;
        save: jest.Mock;
        find: jest.Mock;
        findOne: jest.Mock;
        preload: jest.Mock;
        manager: { transaction: jest.Mock };
    };
    let membershipRepository: { find: jest.Mock };
    /** The transaction's entity manager, which removeMember uses for its locked check-and-remove. */
    let manager: { count: jest.Mock; delete: jest.Mock; findOne: jest.Mock; update: jest.Mock };
    let accountService: { addToOrganization: jest.Mock };
    let assetsService: { delete: jest.Mock; upload: jest.Mock };
    let auditService: { record: jest.Mock };
    let logger: { debug: jest.Mock; warn: jest.Mock };

    beforeEach(async () => {
        jest.clearAllMocks();

        organizationRepository = {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            preload: jest.fn(),
            manager: {
                transaction: jest.fn((work: (transactionManager: typeof manager) => Promise<unknown>) => work(manager))
            }
        };
        membershipRepository = { find: jest.fn() };
        manager = {
            count: jest.fn().mockResolvedValue(2),
            delete: jest.fn(),
            update: jest.fn(),
            findOne: jest.fn()
        };
        accountService = { addToOrganization: jest.fn() };
        assetsService = { delete: jest.fn(), upload: jest.fn() };
        auditService = { record: jest.fn() };
        logger = { debug: jest.fn(), warn: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                OrganizationService,
                {
                    provide: getRepositoryToken(Organization),
                    useValue: organizationRepository
                },
                { provide: getRepositoryToken(Membership), useValue: membershipRepository },
                { provide: AccountService, useValue: accountService },
                { provide: AssetsService, useValue: assetsService },
                { provide: AuditService, useValue: auditService },
                { provide: LoggerService, useValue: logger }
            ]
        }).compile();

        service = module.get(OrganizationService);
    });

    describe('create', () => {
        beforeEach(() => {
            organizationRepository.create.mockReturnValue({ name: 'Acme' });
            organizationRepository.save.mockResolvedValue({ id: 'org-1', name: 'Acme' });
        });

        it('adds a creator with no role to the organization as organization:admin', async () => {
            await service.create({ name: 'Acme' }, { id: 'acc-1', role: null } as Account);

            expect(organizationRepository.create).toHaveBeenCalledWith({ name: 'Acme' });
            expect(accountService.addToOrganization).toHaveBeenCalledWith(
                'acc-1',
                AccountRole.OrganizationAdmin,
                'org-1',
                { actorID: 'acc-1', source: AuditGrantSource.OrganizationCreation }
            );
        });

        it('adds a customer creator to the organization, leaving their role to addToOrganization', async () => {
            await service.create({ name: 'Acme' }, { id: 'acc-1', role: AccountRole.OrganizationMember } as Account);

            expect(accountService.addToOrganization).toHaveBeenCalledWith(
                'acc-1',
                AccountRole.OrganizationAdmin,
                'org-1',
                { actorID: 'acc-1', source: AuditGrantSource.OrganizationCreation }
            );
        });

        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
            'does not add a %s creator to the organization',
            async (role) => {
                const result = await service.create({ name: 'Acme' }, { id: 'acc-1', role } as Account);

                expect(accountService.addToOrganization).not.toHaveBeenCalled();
                expect(result).toEqual({ id: 'org-1', name: 'Acme' });
            }
        );
    });

    describe('readMembers', () => {
        it('returns each member with the role they hold in this organization', async () => {
            const account = { email: 'ada@example.com', firstName: 'Ada', id: 'acc-1', lastName: 'Admin' };
            membershipRepository.find.mockResolvedValue([
                { account, id: 'mem-1', role: AccountRole.OrganizationAdmin }
            ]);

            const result = await service.readMembers('org-1');

            expect(membershipRepository.find).toHaveBeenCalledWith({
                order: { account: { lastName: 'ASC', firstName: 'ASC' } },
                relations: { account: true },
                select: { account: { email: true, firstName: true, id: true, lastName: true }, id: true, role: true },
                where: { organization: { id: 'org-1' } }
            });
            expect(result).toEqual([{ ...account, role: AccountRole.OrganizationAdmin }]);
        });
    });

    describe('changeMemberRole', () => {
        const actor = { id: 'acc-9' } as Account;
        /** Hands the transaction an organization, then a membership holding `role`. */
        const memberWith = (role: AccountRole) =>
            manager.findOne.mockResolvedValueOnce({ id: 'org-1' }).mockResolvedValueOnce({ id: 'mem-1', role });

        it('locks the organization, then promotes the member', async () => {
            memberWith(AccountRole.OrganizationMember);

            const result = await service.changeMemberRole('org-1', 'acc-1', AccountRole.OrganizationAdmin, actor);

            expect(manager.findOne).toHaveBeenNthCalledWith(1, Organization, {
                where: { id: 'org-1' },
                lock: { mode: 'pessimistic_write' }
            });
            expect(manager.count).not.toHaveBeenCalled();
            expect(manager.update).toHaveBeenCalledWith(Membership, 'mem-1', { role: AccountRole.OrganizationAdmin });
            expect(auditService.record).toHaveBeenCalledWith(manager, {
                actorId: 'acc-9',
                affectedAccountId: 'acc-1',
                metadata: {
                    newRole: AccountRole.OrganizationAdmin,
                    previousRole: AccountRole.OrganizationMember,
                    scope: RoleChangeScope.Organization
                },
                organizationId: 'org-1',
                type: AuditEventType.AccountRoleChanged
            });
            expect(auditService.record.mock.invocationCallOrder[0]).toBeGreaterThan(
                manager.update.mock.invocationCallOrder[0]
            );
            expect(result).toEqual({ id: 'acc-1', role: AccountRole.OrganizationAdmin });
        });

        it('demotes an admin when another admin remains', async () => {
            memberWith(AccountRole.OrganizationAdmin);

            await service.changeMemberRole('org-1', 'acc-1', AccountRole.OrganizationMember, actor);

            expect(manager.update).toHaveBeenCalledWith(Membership, 'mem-1', { role: AccountRole.OrganizationMember });
            expect(auditService.record).toHaveBeenCalledWith(
                manager,
                expect.objectContaining({
                    metadata: {
                        newRole: AccountRole.OrganizationMember,
                        previousRole: AccountRole.OrganizationAdmin,
                        scope: RoleChangeScope.Organization
                    }
                })
            );
        });

        it('rejects the change when the audit write fails', async () => {
            const failure = new Error('audit failed');

            memberWith(AccountRole.OrganizationMember);
            auditService.record.mockRejectedValue(failure);

            await expect(service.changeMemberRole('org-1', 'acc-1', AccountRole.OrganizationAdmin, actor)).rejects.toBe(
                failure
            );
        });

        it("refuses to demote the organization's last admin", async () => {
            memberWith(AccountRole.OrganizationAdmin);
            manager.count.mockResolvedValue(1);

            await expect(
                service.changeMemberRole('org-1', 'acc-1', AccountRole.OrganizationMember, actor)
            ).rejects.toThrow(new ForbiddenException('An organization must keep at least one admin.'));
            expect(manager.update).not.toHaveBeenCalled();
            expect(auditService.record).not.toHaveBeenCalled();
        });

        it('writes nothing when the member already has the role, even the last admin', async () => {
            memberWith(AccountRole.OrganizationAdmin);
            manager.count.mockResolvedValue(1);

            await service.changeMemberRole('org-1', 'acc-1', AccountRole.OrganizationAdmin, actor);

            expect(manager.update).not.toHaveBeenCalled();
            expect(auditService.record).not.toHaveBeenCalled();
        });

        it('returns 404 for an account that is not a member', async () => {
            manager.findOne.mockResolvedValueOnce({ id: 'org-1' }).mockResolvedValueOnce(null);

            await expect(
                service.changeMemberRole('org-1', 'acc-9', AccountRole.OrganizationAdmin, actor)
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('removeMember', () => {
        const organization = { id: 'org-1' };
        const actor = { id: 'acc-9' } as Account;

        it('locks the organization, then removes the membership', async () => {
            manager.findOne
                .mockResolvedValueOnce(organization)
                .mockResolvedValueOnce({ id: 'mem-2', role: AccountRole.OrganizationMember });

            const result = await service.removeMember('org-1', 'acc-2', actor);

            expect(manager.findOne).toHaveBeenNthCalledWith(1, Organization, {
                where: { id: 'org-1' },
                lock: { mode: 'pessimistic_write' }
            });
            expect(manager.findOne).toHaveBeenNthCalledWith(2, Membership, {
                where: { account: { id: 'acc-2' }, organization: { id: 'org-1' } }
            });
            expect(manager.delete).toHaveBeenCalledWith(Membership, 'mem-2');
            expect(result).toEqual({ status: 'success' });
        });

        it('lets an organization admin go when another admin remains, including removing themselves', async () => {
            manager.findOne
                .mockResolvedValueOnce(organization)
                .mockResolvedValueOnce({ id: 'mem-1', role: AccountRole.OrganizationAdmin });

            await service.removeMember('org-1', 'acc-1', actor);

            expect(manager.count).toHaveBeenCalledWith(Membership, {
                where: { organization: { id: 'org-1' }, role: AccountRole.OrganizationAdmin }
            });
            expect(manager.delete).toHaveBeenCalledWith(Membership, 'mem-1');
        });

        it("refuses to remove the organization's last admin", async () => {
            manager.findOne
                .mockResolvedValueOnce(organization)
                .mockResolvedValueOnce({ id: 'mem-1', role: AccountRole.OrganizationAdmin });
            manager.count.mockResolvedValue(1);

            await expect(service.removeMember('org-1', 'acc-1', actor)).rejects.toThrow(
                new ForbiddenException('An organization must keep at least one admin.')
            );
            expect(manager.delete).not.toHaveBeenCalled();
        });

        it('returns 404 for an account that is not a member', async () => {
            manager.findOne.mockResolvedValueOnce(organization).mockResolvedValueOnce(null);

            await expect(service.removeMember('org-1', 'acc-9', actor)).rejects.toThrow(
                new NotFoundException('That account is not a member of this organization.')
            );
        });

        it('returns 404 for an organization that does not exist', async () => {
            manager.findOne.mockResolvedValueOnce(null);

            await expect(service.removeMember('org-9', 'acc-1', actor)).rejects.toThrow(
                new NotFoundException('Organization not found.')
            );
        });

        it('records the removal in the same transaction, after the membership is deleted', async () => {
            manager.findOne
                .mockResolvedValueOnce(organization)
                .mockResolvedValueOnce({ id: 'mem-2', role: AccountRole.OrganizationAdmin });

            await service.removeMember('org-1', 'acc-2', actor);

            expect(auditService.record).toHaveBeenCalledTimes(1);
            expect(auditService.record).toHaveBeenCalledWith(manager, {
                actorId: 'acc-9',
                affectedAccountId: 'acc-2',
                metadata: { role: AccountRole.OrganizationAdmin },
                organizationId: 'org-1',
                type: AuditEventType.OrganizationMembershipRemoved
            });
            expect(manager.delete.mock.invocationCallOrder[0]).toBeLessThan(
                auditService.record.mock.invocationCallOrder[0]
            );
        });

        it('fails the removal when the record cannot be written, so the transaction rolls back', async () => {
            const failure = new Error('the audit write failed');

            manager.findOne
                .mockResolvedValueOnce(organization)
                .mockResolvedValueOnce({ id: 'mem-2', role: AccountRole.OrganizationMember });
            auditService.record.mockRejectedValue(failure);

            await expect(service.removeMember('org-1', 'acc-2', actor)).rejects.toBe(failure);
            expect(logger.debug).not.toHaveBeenCalledWith(expect.stringContaining('removed from'), expect.anything());
        });

        it.each([
            ['the last admin', AccountRole.OrganizationAdmin, 1],
            ['a missing member', null, 2]
        ])('records nothing when it refuses %s', async (_name, role, adminCount) => {
            manager.findOne.mockResolvedValueOnce(organization).mockResolvedValueOnce(role && { id: 'mem-1', role });
            manager.count.mockResolvedValue(adminCount);

            await expect(service.removeMember('org-1', 'acc-1', actor)).rejects.toThrow();
            expect(auditService.record).not.toHaveBeenCalled();
        });

        it('records nothing for an organization that does not exist', async () => {
            manager.findOne.mockResolvedValueOnce(null);

            await expect(service.removeMember('org-9', 'acc-1', actor)).rejects.toThrow();
            expect(auditService.record).not.toHaveBeenCalled();
        });
    });

    describe('readAll', () => {
        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
            'returns every active organization to a %s',
            async (role) => {
                const list = [{ id: 'org-1' }];
                organizationRepository.find.mockResolvedValue(list);

                const result = await service.readAll({ id: 'acc-1', role } as Account);

                expect(organizationRepository.find).toHaveBeenCalledWith({
                    relations: { logo: true },
                    where: { isActive: true }
                });
                expect(result).toEqual(list);
            }
        );

        it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember, null])(
            'returns only the organizations a %s account belongs to',
            async (role) => {
                organizationRepository.find.mockResolvedValue([]);

                await service.readAll({ id: 'acc-1', role } as Account);

                expect(organizationRepository.find).toHaveBeenCalledWith({
                    relations: { logo: true },
                    where: { isActive: true, membershipList: { account: { id: 'acc-1' } } }
                });
            }
        );
    });

    describe('readOne', () => {
        it('throws NotFoundException when the organization does not exist', async () => {
            organizationRepository.findOne.mockResolvedValue(null);

            await expect(service.readOne('org-1')).rejects.toThrow(NotFoundException);
        });

        it('returns the organization when found', async () => {
            const organization = { id: 'org-1' };
            organizationRepository.findOne.mockResolvedValue(organization);

            const result = await service.readOne('org-1');

            expect(result).toEqual(organization);
        });
    });

    describe('update', () => {
        it('throws NotFoundException when the organization does not exist', async () => {
            organizationRepository.preload.mockResolvedValue(undefined);

            await expect(service.update('org-1', { name: 'New Name' } as any)).rejects.toThrow(NotFoundException);
        });

        it('updates the organization when found', async () => {
            organizationRepository.preload.mockResolvedValue({
                id: 'org-1',
                name: 'New Name'
            });
            organizationRepository.save.mockResolvedValue({
                id: 'org-1',
                name: 'New Name'
            });

            const result = await service.update('org-1', {
                name: 'New Name'
            } as any);

            expect(result).toEqual({ id: 'org-1', name: 'New Name' });
        });

        it('always updates the organization in the route, even if the body names another', async () => {
            organizationRepository.preload.mockResolvedValue({ id: 'org-1', name: 'New Name' });

            await service.update('org-1', { id: 'org-2', name: 'New Name' } as OrganizationUpdateDTO);

            expect(organizationRepository.preload).toHaveBeenCalledWith({ id: 'org-1', name: 'New Name' });
            expect(organizationRepository.findOne).not.toHaveBeenCalled();
        });
    });

    describe('uploadLogo', () => {
        const file = { buffer: Buffer.from('img') } as Express.Multer.File;
        const uploader = { id: 'acc-1' } as Account;
        const newLogo = { id: 'asset-new' };

        beforeEach(() => {
            assetsService.upload.mockResolvedValue(newLogo);
            organizationRepository.preload.mockResolvedValue({ id: 'org-1', logo: newLogo });
            organizationRepository.save.mockResolvedValue({ id: 'org-1', logo: newLogo });
        });

        it('throws NotFoundException, without uploading, when the organization does not exist', async () => {
            organizationRepository.findOne.mockResolvedValue(null);

            await expect(service.uploadLogo('org-1', file, uploader)).rejects.toThrow(NotFoundException);
            expect(assetsService.upload).not.toHaveBeenCalled();
        });

        it('uploads under the logo rules and links the new asset as the logo', async () => {
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1', logo: null });

            const result = await service.uploadLogo('org-1', file, uploader);

            expect(organizationRepository.findOne).toHaveBeenCalledWith({
                where: { id: 'org-1' },
                relations: { logo: true }
            });
            expect(assetsService.upload).toHaveBeenCalledWith(file, AssetsService.logoRules, uploader);
            expect(organizationRepository.preload).toHaveBeenCalledWith({ id: 'org-1', logo: newLogo });
            expect(assetsService.delete).not.toHaveBeenCalled();
            expect(result).toEqual({ id: 'org-1', logo: newLogo });
        });

        it('deletes the replaced logo, after the new one is linked', async () => {
            const oldLogo = { id: 'asset-old' };
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1', logo: oldLogo });

            await service.uploadLogo('org-1', file, uploader);

            expect(assetsService.delete).toHaveBeenCalledWith(oldLogo);
            expect(organizationRepository.save.mock.invocationCallOrder[0]).toBeLessThan(
                assetsService.delete.mock.invocationCallOrder[0]
            );
        });

        it('keeps the new logo, logging a warning, when the replaced one cannot be deleted', async () => {
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1', logo: { id: 'asset-old' } });
            assetsService.delete.mockRejectedValue(new Error('storage down'));

            await expect(service.uploadLogo('org-1', file, uploader)).resolves.toEqual({ id: 'org-1', logo: newLogo });
            expect(logger.warn).toHaveBeenCalled();
        });

        it('does not save when the upload fails', async () => {
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1', logo: null });
            assetsService.upload.mockRejectedValue(new Error('storage down'));

            await expect(service.uploadLogo('org-1', file, uploader)).rejects.toThrow('storage down');
            expect(organizationRepository.save).not.toHaveBeenCalled();
        });
    });

    describe('delete', () => {
        it('throws NotFoundException when the organization does not exist', async () => {
            organizationRepository.preload.mockResolvedValue(undefined);

            await expect(service.delete('org-1')).rejects.toThrow(NotFoundException);
        });

        it('soft-deletes the organization when found', async () => {
            organizationRepository.preload.mockResolvedValue({
                id: 'org-1',
                isActive: false
            });
            organizationRepository.save.mockResolvedValue({
                id: 'org-1',
                isActive: false
            });

            const result = await service.delete('org-1');

            expect(organizationRepository.preload).toHaveBeenCalledWith({
                id: 'org-1',
                isActive: false
            });
            expect(result).toEqual({ id: 'org-1', isActive: false });
        });
    });
});
