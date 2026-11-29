// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** Whether `account` holds `role` and belongs to the organization with `organizationID`. Unlike {@link hasRole},
 * membership in a different organization doesn't count. */
export function hasRoleForOrganization(
    account: AccountDTO | null | undefined,
    role: AccountRole,
    organizationID: string | null | undefined
): boolean {
    if (!organizationID || account?.role !== role) {
        return false;
    }

    return (account.organizationList ?? []).some((organization) => organization.id === organizationID);
}
