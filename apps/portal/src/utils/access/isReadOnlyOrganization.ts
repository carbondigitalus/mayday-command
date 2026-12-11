// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

// Custom Modules
import { hasAnyRole } from './hasRole';

/** Whether `organization` is read only for `account`: it's deactivated and the account isn't platform staff. The API
 * refuses their changes, so the controls for them are left out. */
export function isReadOnlyOrganization(
    account: AccountDTO | null | undefined,
    organization: Pick<OrganizationDTO, 'isActive'> | null | undefined
): boolean {
    return organization?.isActive === false && !hasAnyRole(account, platformRoles);
}
