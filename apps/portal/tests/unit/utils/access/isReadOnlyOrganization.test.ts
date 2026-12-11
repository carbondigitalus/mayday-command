// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { isReadOnlyOrganization } from '@/utils/access/isReadOnlyOrganization';

describe('isReadOnlyOrganization', () => {
    const customer = Object.assign(new AccountDTO(), { id: 'acc-1', role: null });

    it('is true for a customer of a deactivated organization', () => {
        expect(isReadOnlyOrganization(customer, { isActive: false })).toBe(true);
        expect(isReadOnlyOrganization(null, { isActive: false })).toBe(true);
    });

    it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])('is false for %s', (role) => {
        const staff = Object.assign(new AccountDTO(), { id: 'acc-2', role });

        expect(isReadOnlyOrganization(staff, { isActive: false })).toBe(false);
    });

    it('is false for an organization that is active, or not known', () => {
        expect(isReadOnlyOrganization(customer, { isActive: true })).toBe(false);
        expect(isReadOnlyOrganization(customer, {})).toBe(false);
        expect(isReadOnlyOrganization(customer, undefined)).toBe(false);
    });
});
