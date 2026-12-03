// Custom Modules
import AccountRole from '../../../src/enums/AccountRole.enum';
import { organizationMembersSchema } from '../../../src/schema/OrganizationMembers.schema';

describe('organizationMembersSchema', () => {
    const invitedEmail = 'jane@example.com';

    it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember])('accepts the %s role', (role) => {
        expect(organizationMembersSchema.safeParse({ invitedEmail, role }).success).toBe(true);
    });

    it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])('rejects the platform role %s', (role) => {
        const result = organizationMembersSchema.safeParse({ invitedEmail, role });

        expect(result.error?.issues[0].message).toBe('Please select a role.');
    });

    it('rejects a malformed email', () => {
        const result = organizationMembersSchema.safeParse({
            invitedEmail: 'jane',
            role: AccountRole.OrganizationMember
        });

        expect(result.error?.issues[0].message).toBe('Please enter a valid email.');
    });
});
