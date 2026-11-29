// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { hasRoleForOrganization } from '@/utils/access/hasRoleForOrganization';

describe('hasRoleForOrganization', () => {
    const acme = Object.assign(new OrganizationDTO(), { id: 'org-1', name: 'Acme' });
    const admin = Object.assign(new AccountDTO(), {
        id: 'acc-1',
        organizationList: [acme],
        role: AccountRole.OrganizationAdmin
    });

    it('returns false when there is no account', () => {
        expect(hasRoleForOrganization(null, AccountRole.OrganizationAdmin, 'org-1')).toBe(false);
    });

    it('returns false when no organization is given', () => {
        expect(hasRoleForOrganization(admin, AccountRole.OrganizationAdmin, undefined)).toBe(false);
    });

    it('returns true when the account has the role and belongs to the organization', () => {
        expect(hasRoleForOrganization(admin, AccountRole.OrganizationAdmin, 'org-1')).toBe(true);
    });

    it('returns false when the account belongs to a different organization', () => {
        expect(hasRoleForOrganization(admin, AccountRole.OrganizationAdmin, 'org-2')).toBe(false);
    });

    it('returns false when the account belongs to the organization with a different role', () => {
        const member = Object.assign(new AccountDTO(), { ...admin, role: AccountRole.OrganizationMember });

        expect(hasRoleForOrganization(member, AccountRole.OrganizationAdmin, 'org-1')).toBe(false);
    });

    it('returns false when the account belongs to no organizations', () => {
        const unattached = Object.assign(new AccountDTO(), { id: 'acc-2', role: AccountRole.OrganizationAdmin });

        expect(hasRoleForOrganization(unattached, AccountRole.OrganizationAdmin, 'org-1')).toBe(false);
    });
});
