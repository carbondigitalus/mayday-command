// NPM Modules
import { IsIn } from 'class-validator';

// Shared Modules
import { organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** The metadata of `organization.membership.removed`. Every field an event may carry is declared here, and nothing
 * else is stored. */
export default class OrganizationMembershipRemovedMetadata {
    /** The role the removed account held in the organization. */
    @IsIn(organizationRoles)
    role: AccountRole;
}
