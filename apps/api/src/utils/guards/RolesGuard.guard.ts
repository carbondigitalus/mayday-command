// NPM Modules
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

// Shared Modules
import { organizationRoles, platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import requiresRoleKey from '../constants/role';
import RequiresRoleMetadata from '../interfaces/RequiresRoleMetadata.interface';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import deactivatedOrganizationMessage from 'src/utils/constants/deactivated-organization';

/** Authorizes a request by role, read from the `@RequiresRole` requirement: an array means "any of these". A platform
 * role is the account's own, and reaches every organization. An organization role is held per membership: when the
 * route names an organization, only the role held in that one counts, and otherwise a role held in any of the
 * account's organizations does. A deactivated organization is read only: on a route that names one, an organization role
 * allows `GET` and nothing else. Routes with no `@RequiresRole` pass through. */
@Injectable()
export default class RolesGuard implements CanActivate {
    /** The reflector, plus the membership repository for organization roles. */
    constructor(
        private reflector: Reflector,
        @InjectRepository(Membership)
        private membershipRepository: Repository<Membership>
    ) {}

    /** Denies the request unless the account's platform role, or its role in the organization concerned, is one the
     * route requires.
     * @throws ForbiddenException when it isn't, or when an organization role would change a deactivated organization. */
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requirement = this.reflector.get<RequiresRoleMetadata | undefined>(requiresRoleKey, context.getHandler());

        if (!requirement) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const account = request.account as Account | undefined;

        if (!account) {
            throw new ForbiddenException('Authentication required.');
        }

        const roles = Array.isArray(requirement.role) ? requirement.role : [requirement.role];

        if (account.role && platformRoles.includes(account.role) && roles.includes(account.role)) {
            return true;
        }

        const isWrite = request.method !== 'GET';

        if (!(await this.hasOrganizationRole(account, roles, requirement, request.params, isWrite))) {
            throw new ForbiddenException('You do not have the required role for this action.');
        }

        return true;
    }

    /** Whether one of the account's memberships holds one of `roles`, looking only at the route's organization when
     * it names one. */
    private async hasOrganizationRole(
        account: Account,
        roles: AccountRole[],
        requirement: RequiresRoleMetadata,
        params: Record<string, string> | undefined,
        isWrite: boolean
    ) {
        const allowedRoleList = roles.filter((role) => organizationRoles.includes(role));
        const organizationID = requirement.resourceParam ? params?.[requirement.resourceParam] : undefined;

        if (!allowedRoleList.length || (requirement.resourceParam && !organizationID)) {
            return false;
        }

        const where = {
            account: { id: account.id },
            ...(organizationID ? { organization: { id: organizationID } } : {}),
            role: In(allowedRoleList)
        };

        if (!(await this.membershipRepository.exists({ where }))) {
            return false;
        }

        if (
            isWrite &&
            organizationID &&
            !(await this.membershipRepository.exists({
                where: { ...where, organization: { id: organizationID, isActive: true } }
            }))
        ) {
            throw new ForbiddenException(deactivatedOrganizationMessage);
        }

        return true;
    }
}
