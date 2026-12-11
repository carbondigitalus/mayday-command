// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** Whether `account` holds the organization role `role` in the organization with `organizationID`. A role held in
 * another organization doesn't count. */
export function hasRoleForOrganization(
    account: AccountDTO | null | undefined,
    role: AccountRole,
    organizationID: string | null | undefined
): boolean {
    if (!organizationID) {
        return false;
    }

    return (account?.membershipList ?? []).some(
        (membership) => membership.organization?.id === organizationID && membership.role === role
    );
}
