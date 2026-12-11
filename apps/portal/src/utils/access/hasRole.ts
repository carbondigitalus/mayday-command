// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** Whether `account` holds the platform role `role`. For an organization role, use `hasRoleForOrganization`. */
export function hasRole(account: AccountDTO | null | undefined, role: AccountRole): boolean {
    return !!account?.role && account.role === role;
}

/** Whether `account` holds any of the platform `roles`. */
export function hasAnyRole(account: AccountDTO | null | undefined, roles: AccountRole[]): boolean {
    return !!account?.role && roles.includes(account.role);
}
