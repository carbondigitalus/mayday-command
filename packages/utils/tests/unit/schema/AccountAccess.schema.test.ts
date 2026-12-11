// Custom Modules
import AccountRole from '../../../src/enums/AccountRole.enum';
import { accountAccessSchema } from '../../../src/schema/AccountAccess.schema';

describe('accountAccessSchema', () => {
    it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent, null])('accepts %s', (role) => {
        expect(accountAccessSchema.safeParse({ role }).success).toBe(true);
    });

    it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember])(
        'rejects the organization role %s',
        (role) => {
            expect(accountAccessSchema.safeParse({ role }).success).toBe(false);
        }
    );

    it('rejects an unknown role', () => {
        const result = accountAccessSchema.safeParse({ role: 'owner' });

        expect(result.error?.issues[0].message).toBe('Please select a role.');
    });
});
