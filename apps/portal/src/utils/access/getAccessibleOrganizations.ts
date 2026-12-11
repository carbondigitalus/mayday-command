// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

/** Every organization `account` belongs to, whatever its role. Empty for no account, or one with no memberships. */
export function getAccessibleOrganizations(account: AccountDTO | null | undefined): OrganizationDTO[] {
    return (account?.membershipList ?? []).flatMap(({ organization }) => (organization ? [organization] : []));
}
