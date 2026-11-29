// Custom Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccessStatus from '@mayday-command/utils/enums/AccessStatus.enum';

/** Whether `account` holds an active grant for `moduleRole` (e.g.
 * `'organization:admin'`) scoped specifically to `organizationID` — unlike
 * {@link hasRole}, a grant on a *different* organization doesn't count. */
export function hasRoleForOrganization(
    account: AccountDTO | null | undefined,
    moduleRole: string,
    organizationID: string | null | undefined
): boolean {
    if (!organizationID) {
        return false;
    }

    return (account?.accessList ?? []).some(
        (access) =>
            access.status === AccessStatus.Active &&
            `${access.role?.module?.key}:${access.role?.name}` === moduleRole &&
            access.organization?.id === organizationID
    );
}
