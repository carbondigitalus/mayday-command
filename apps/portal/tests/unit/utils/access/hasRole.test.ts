// Shared Modules
import { staffAccessRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { hasAnyRole, hasRole } from '@/utils/access/hasRole';

describe('hasRole', () => {
    const agent = Object.assign(new AccountDTO(), { id: 'acc-1', role: AccountRole.PlatformAgent });

    it("matches the account's role", () => {
        expect(hasRole(agent, AccountRole.PlatformAgent)).toBe(true);
        expect(hasRole(agent, AccountRole.PlatformAdmin)).toBe(false);
    });

    it('is false with no account, or an account with no role yet', () => {
        expect(hasRole(null, AccountRole.PlatformAgent)).toBe(false);
        expect(hasRole(Object.assign(new AccountDTO(), { id: 'acc-2', role: null }), AccountRole.PlatformAgent)).toBe(
            false
        );
    });
});

describe('hasAnyRole', () => {
    it('is true when the account holds one of the roles', () => {
        const admin = Object.assign(new AccountDTO(), { id: 'acc-1', role: AccountRole.PlatformAdmin });

        expect(hasAnyRole(admin, staffAccessRoles)).toBe(true);
    });

    it('is false when it holds none of them, or no role at all', () => {
        const member = Object.assign(new AccountDTO(), { id: 'acc-1', role: AccountRole.OrganizationMember });

        expect(hasAnyRole(member, staffAccessRoles)).toBe(false);
        expect(hasAnyRole(undefined, staffAccessRoles)).toBe(false);
    });
});
