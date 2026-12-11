// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { hasRoleForOrganization } from '@/utils/access/hasRoleForOrganization';

describe('hasRoleForOrganization', () => {
    const acme = Object.assign(new OrganizationDTO(), { id: 'org-1', name: 'Acme' });
    const beta = Object.assign(new OrganizationDTO(), { id: 'org-2', name: 'Beta' });
    const account = Object.assign(new AccountDTO(), {
        id: 'acc-1',
        membershipList: [
            { organization: acme, role: AccountRole.OrganizationAdmin },
            { organization: beta, role: AccountRole.OrganizationMember }
        ]
    });

    it('returns false when there is no account', () => {
        expect(hasRoleForOrganization(null, AccountRole.OrganizationAdmin, 'org-1')).toBe(false);
    });

    it('returns false when no organization is given', () => {
        expect(hasRoleForOrganization(account, AccountRole.OrganizationAdmin, undefined)).toBe(false);
    });

    it('returns true for the role held in that organization', () => {
        expect(hasRoleForOrganization(account, AccountRole.OrganizationAdmin, 'org-1')).toBe(true);
        expect(hasRoleForOrganization(account, AccountRole.OrganizationMember, 'org-2')).toBe(true);
    });

    it('does not carry a role from one organization into another', () => {
        expect(hasRoleForOrganization(account, AccountRole.OrganizationAdmin, 'org-2')).toBe(false);
    });

    it('returns false for an organization the account does not belong to', () => {
        expect(hasRoleForOrganization(account, AccountRole.OrganizationAdmin, 'org-3')).toBe(false);
    });

    it('returns false when the account belongs to no organizations', () => {
        const unattached = Object.assign(new AccountDTO(), { id: 'acc-2' });

        expect(hasRoleForOrganization(unattached, AccountRole.OrganizationAdmin, 'org-1')).toBe(false);
    });
});
