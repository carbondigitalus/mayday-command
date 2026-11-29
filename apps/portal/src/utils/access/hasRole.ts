// Custom Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccessStatus from '@mayday-command/utils/enums/AccessStatus.enum';

/** Whether `account` holds an active grant for `moduleRole` (e.g. `'organization:admin'`). */
export function hasRole(account: AccountDTO | null | undefined, moduleRole: string): boolean {
    return (account?.accessList ?? []).some(
        (access) =>
            access.status === AccessStatus.Active && `${access.role?.module?.key}:${access.role?.name}` === moduleRole
    );
}

/** Whether `account` holds an active grant for any of `moduleRoles`. */
export function hasAnyRole(account: AccountDTO | null | undefined, moduleRoles: string[]): boolean {
    return moduleRoles.some((moduleRole) => hasRole(account, moduleRole));
}

/** Whether `account` holds an active grant under any of `moduleKeys` (e.g. `['cms', 'magazine']`), whatever the role. */
export function hasAnyModuleRole(account: AccountDTO | null | undefined, moduleKeys: string[]): boolean {
    return (account?.accessList ?? []).some(
        (access) =>
            access.status === AccessStatus.Active &&
            access.role?.module?.key &&
            moduleKeys.includes(access.role.module.key)
    );
}
