// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { getAccessibleOrganizations } from '@/utils/access/getAccessibleOrganizations';

describe('getAccessibleOrganizations', () => {
    it('returns every organization the account belongs to', () => {
        const acme = Object.assign(new OrganizationDTO(), { id: 'org-1', name: 'Acme' });
        const account = Object.assign(new AccountDTO(), {
            id: 'acc-1',
            membershipList: [{ organization: acme, role: AccountRole.OrganizationMember }]
        });

        expect(getAccessibleOrganizations(account)).toEqual([acme]);
    });

    it('returns an empty list with no account, or no memberships', () => {
        expect(getAccessibleOrganizations(null)).toEqual([]);
        expect(getAccessibleOrganizations(Object.assign(new AccountDTO(), { id: 'acc-1' }))).toEqual([]);
    });
});
