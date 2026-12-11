// NPM Modules
import { IsIn } from 'class-validator';

// Shared Modules
import { organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** The body of `PATCH /organization/:organizationID/member/:accountID`. */
export default class OrganizationRoleChangeDTO {
    /** The member's new role in this organization. */
    @IsIn(organizationRoles)
    role: AccountRole;
}
