// Custom Modules
import { hasRoleForOrganization } from '@/utils/access/hasRoleForOrganization';

describe('hasRoleForOrganization', () => {
    it('returns false when account is null', () => {
        expect(hasRoleForOrganization(null, 'organization:admin', 'org-1')).toBe(false);
    });

    it('returns false when organizationID is not provided', () => {
        const account: any = {
            accessList: [
                {
                    status: 'active',
                    role: { name: 'admin', module: { key: 'organization' } },
                    organization: { id: 'org-1' }
                }
            ]
        };

        expect(hasRoleForOrganization(account, 'organization:admin', undefined)).toBe(false);
    });

    it('returns true when an active grant matches the module:role for that organization', () => {
        const account: any = {
            accessList: [
                {
                    status: 'active',
                    role: { name: 'admin', module: { key: 'organization' } },
                    organization: { id: 'org-1' }
                }
            ]
        };

        expect(hasRoleForOrganization(account, 'organization:admin', 'org-1')).toBe(true);
    });

    it('returns false when the matching grant is scoped to a different organization', () => {
        const account: any = {
            accessList: [
                {
                    status: 'active',
                    role: { name: 'admin', module: { key: 'organization' } },
                    organization: { id: 'org-2' }
                }
            ]
        };

        expect(hasRoleForOrganization(account, 'organization:admin', 'org-1')).toBe(false);
    });

    it('returns false when the matching grant on that organization is revoked', () => {
        const account: any = {
            accessList: [
                {
                    status: 'revoked',
                    role: { name: 'admin', module: { key: 'organization' } },
                    organization: { id: 'org-1' }
                }
            ]
        };

        expect(hasRoleForOrganization(account, 'organization:admin', 'org-1')).toBe(false);
    });

    it('returns false when the account has no access list', () => {
        expect(hasRoleForOrganization({ accessList: undefined } as any, 'organization:admin', 'org-1')).toBe(false);
    });
});
