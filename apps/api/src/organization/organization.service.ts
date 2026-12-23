// NPM Modules
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import OrganizationCreateDTO from './dto/create.dto';
import OrganizationUpdateDTO from './dto/update.dto';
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

/** CRUD for Organization, including the creator joining what they create. */
@Injectable()
export default class OrganizationService {
    /** The membership and organization repositories, plus the account, assets and logger services. */
    constructor(
        @InjectRepository(Membership)
        private membershipRepository: Repository<Membership>,
        @InjectRepository(Organization)
        private organizationRepository: Repository<Organization>,
        private accountService: AccountService,
        private assetsService: AssetsService,
        private auditService: AuditService,
        private logger: LoggerService
    ) {}

    /** Sets the role `accountID` holds in the organization. The organization must keep at least one admin, so the last
     * one can't be demoted.
     * @throws NotFoundException when the organization doesn't exist or the account isn't a member of it.
     * @throws ForbiddenException when it would demote the organization's last admin. */
    async changeMemberRole(organizationID: string, accountID: string, role: AccountRole, actor: Account) {
        const logContext = 'OrganizationService-changeMemberRole';

        await this.organizationRepository.manager.transaction(async (manager) => {
            const membership = await this.findMembershipToChange(manager, organizationID, accountID, logContext);

            if (membership.role === role) {
                return;
            }

            if (membership.role === AccountRole.OrganizationAdmin) {
                await this.assertAnotherAdmin(manager, organizationID, accountID, logContext);
            }

            await manager.update(Membership, membership.id, { role });
            await this.auditService.record(manager, {
                actorId: actor.id,
                affectedAccountId: accountID,
                metadata: { newRole: role, previousRole: membership.role, scope: RoleChangeScope.Organization },
                organizationId: organizationID,
                type: AuditEventType.AccountRoleChanged
            });
        });

        this.logger.debug(`Account ${accountID} is now ${role} of organization ${organizationID}`, logContext);

        return { id: accountID, role };
    }

    /** Creates the organization. A platform admin or agent creates it without joining, then invites its admin. Anyone
     * else joins it as its `organization:admin`. */
    async create(data: OrganizationCreateDTO, creator: Account) {
        const logContext = 'OrganizationService-create';

        const organization = this.organizationRepository.create({ name: data.name });

        const savedOrganization = await this.organizationRepository.save(organization);

        if (!creator.role || !platformRoles.includes(creator.role)) {
            await this.accountService.addToOrganization(
                creator.id,
                AccountRole.OrganizationAdmin,
                savedOrganization.id,
                {
                    actorID: creator.id,
                    source: AuditGrantSource.OrganizationCreation
                }
            );
        }

        this.logger.debug(
            `Organization created successfully: ${savedOrganization.name} (ID: ${savedOrganization.id})`,
            logContext
        );

        return savedOrganization;
    }

    /** Soft-delete: sets `isActive` false, matching this codebase's other resources. */
    async delete(id: string) {
        const logContext = 'OrganizationService-delete';

        const updatedOrganization = await this.organizationRepository.preload({ id, isActive: false });

        if (!updatedOrganization) {
            this.logger.warn(`Organization deletion attempt failed: Organization not found for ID: ${id}`, logContext);
            throw new NotFoundException('Organization not found.');
        }

        const result = await this.organizationRepository.save(updatedOrganization);

        this.logger.debug(`Organization deactivated successfully: ${id}`, logContext);

        return result;
    }

    /** The active organizations `account` may see: every one for a platform admin or agent, otherwise only the ones it
     * belongs to, so one customer can't list another customer's organizations. */
    async readAll(account: Account) {
        const logContext = 'OrganizationService-readAll';

        const isPlatformRole = !!account.role && platformRoles.includes(account.role);

        const organizationList = await this.organizationRepository.find({
            relations: { logo: true },
            where: isPlatformRole
                ? { isActive: true }
                : { isActive: true, membershipList: { account: { id: account.id } } }
        });

        this.logger.debug(
            `Retrieved ${organizationList.length} active organization(s) for account ${account.id}`,
            logContext
        );

        return organizationList;
    }

    /** The organization's members, with their roles, ordered by name. Only the fields a member list needs are
     * returned. */
    async readMembers(organizationID: string) {
        const logContext = 'OrganizationService-readMembers';

        const membershipList = await this.membershipRepository.find({
            order: { account: { lastName: 'ASC', firstName: 'ASC' } },
            relations: { account: true },
            select: { account: { email: true, firstName: true, id: true, lastName: true }, id: true, role: true },
            where: { organization: { id: organizationID } }
        });
        const memberList = membershipList.map(({ account, role }) => ({
            email: account.email,
            firstName: account.firstName,
            id: account.id,
            lastName: account.lastName,
            role
        }));

        this.logger.debug(`Retrieved ${memberList.length} member(s) for organization ${organizationID}`, logContext);

        return memberList;
    }

    /** A single organization by id. */
    async readOne(id: string) {
        const logContext = 'OrganizationService-readOne';

        const organization = await this.organizationRepository.findOne({
            relations: { logo: true },
            where: { id }
        });

        if (!organization) {
            this.logger.warn(`Organization not found with ID: ${id}`, logContext);
            throw new NotFoundException('Organization not found.');
        }

        this.logger.debug(`Organization retrieved successfully: ${organization.name} (ID: ${id})`, logContext);

        return organization;
    }

    /** Removes `accountID` from the organization, on behalf of `actor`. Anyone allowed to manage the organization may
     * do it, including an organization admin removing themselves, but the organization must keep at least one
     * organization admin. The organization's row is locked for the length of the check, so two admins removing each
     * other at once can't leave it with none. The account's role doesn't change.
     *
     * The removal is recorded in the audit history in the same transaction. If the record can't be written, the
     * account stays a member.
     * @throws NotFoundException when the organization doesn't exist or the account isn't a member.
     * @throws ForbiddenException when it would remove the organization's last admin. */
    async removeMember(organizationID: string, accountID: string, actor: Account) {
        const logContext = 'OrganizationService-removeMember';

        await this.organizationRepository.manager.transaction(async (manager) => {
            const membership = await this.findMembershipToChange(manager, organizationID, accountID, logContext);

            if (membership.role === AccountRole.OrganizationAdmin) {
                await this.assertAnotherAdmin(manager, organizationID, accountID, logContext);
            }

            await manager.delete(Membership, membership.id);
            await this.auditService.record(manager, {
                actorId: actor.id,
                affectedAccountId: accountID,
                metadata: { role: membership.role },
                organizationId: organizationID,
                type: AuditEventType.OrganizationMembershipRemoved
            });
        });

        this.logger.debug(`Account ${accountID} removed from organization ${organizationID}`, logContext);

        return { status: 'success' };
    }

    /** Requires organization:admin on `id`, enforced by the controller's RolesGuard. */
    async update(id: string, data: OrganizationUpdateDTO) {
        const logContext = 'OrganizationService-update';

        const updatedOrganization = await this.organizationRepository.preload({ ...data, id });

        if (!updatedOrganization) {
            this.logger.warn(`Organization update attempt failed: Organization not found for ID: ${id}`, logContext);
            throw new NotFoundException('Organization not found.');
        }

        const result = await this.organizationRepository.save(updatedOrganization);

        this.logger.debug(`Organization updated successfully: ${id}`, logContext);

        return result;
    }

    /** Uploads `file` as the organization's logo, uploaded by `uploadedBy`, and deletes the logo it replaces. Access
     * is checked by the controller's RolesGuard. The new logo is linked before the old one is deleted, so the
     * organization is never left without one; if deleting the old one fails, that's logged rather than failing a
     * replacement that already succeeded.
     * @throws NotFoundException when the organization doesn't exist, before anything is uploaded. */
    async uploadLogo(id: string, file: Express.Multer.File, uploadedBy: Account) {
        const logContext = 'OrganizationService-uploadLogo';

        const organization = await this.organizationRepository.findOne({
            where: { id },
            relations: { logo: true }
        });

        if (!organization) {
            this.logger.warn(`Logo upload failed: Organization not found for ID: ${id}`, logContext);
            throw new NotFoundException('Organization not found.');
        }

        const logo = await this.assetsService.upload(file, AssetsService.logoRules, uploadedBy);

        const updatedOrganization = await this.organizationRepository.preload({ id, logo });
        const result = await this.organizationRepository.save(updatedOrganization);

        if (organization.logo) {
            try {
                await this.assetsService.delete(organization.logo);
            } catch (error) {
                this.logger.warn(
                    `Replaced logo ${organization.logo.id} for ${id} could not be deleted: ${error instanceof Error ? error.message : 'unknown error'}`,
                    logContext
                );
            }
        }

        this.logger.debug(`Organization logo updated successfully: ${id}`, logContext);

        return result;
    }

    /** Checks the organization has an admin besides `accountID`. The caller must hold the organization's lock, from
     * {@link OrganizationService.findMembershipToChange}.
     * @throws ForbiddenException when `accountID` is its only admin. */
    private async assertAnotherAdmin(
        manager: EntityManager,
        organizationID: string,
        accountID: string,
        logContext: string
    ) {
        const adminCount = await manager.count(Membership, {
            where: { organization: { id: organizationID }, role: AccountRole.OrganizationAdmin }
        });

        if (adminCount <= 1) {
            this.logger.warn(`Refused: ${accountID} is the last admin of ${organizationID}`, logContext);
            throw new ForbiddenException('An organization must keep at least one admin.');
        }
    }

    /** The membership about to be changed or removed, with its organization locked until the transaction ends, so two
     * changes at once can't leave the organization with no admin.
     * @throws NotFoundException when the organization doesn't exist or the account isn't a member of it. */
    private async findMembershipToChange(
        manager: EntityManager,
        organizationID: string,
        accountID: string,
        logContext: string
    ) {
        const organization = await manager.findOne(Organization, {
            where: { id: organizationID },
            lock: { mode: 'pessimistic_write' }
        });

        if (!organization) {
            this.logger.warn(`Organization not found for ID: ${organizationID}`, logContext);
            throw new NotFoundException('Organization not found.');
        }

        const membership = await manager.findOne(Membership, {
            where: { account: { id: accountID }, organization: { id: organizationID } }
        });

        if (!membership) {
            this.logger.warn(`Account ${accountID} isn't a member of ${organizationID}`, logContext);
            throw new NotFoundException('That account is not a member of this organization.');
        }

        return membership;
    }
}
