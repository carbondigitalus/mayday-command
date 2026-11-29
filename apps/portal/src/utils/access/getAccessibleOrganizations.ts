// Custom Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccessStatus from '@mayday-command/utils/enums/AccessStatus.enum';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

/** Every distinct Organization `account` holds an active role on — any
 * organization-scoped role counts, not just admin. Deduped by id, since an
 * account could in principle hold more than one role on the same org. */
export function getAccessibleOrganizations(account: AccountDTO | null | undefined): OrganizationDTO[] {
    const accessList = account?.accessList ?? [];
    const organizations = new Map<string, OrganizationDTO>();

    for (const access of accessList) {
        if (access.status === AccessStatus.Active && access.organization?.id) {
            organizations.set(access.organization.id, access.organization);
        }
    }

    return Array.from(organizations.values());
}
