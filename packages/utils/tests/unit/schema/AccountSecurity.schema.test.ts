// Custom Modules
import { accountSecuritySchema } from '../../../src/schema/AccountSecurity.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

const password = 'Sup3rSecure!';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = accountSecuritySchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('accountSecuritySchema', () => {
    const valid = { currentPassword: 'weak', password, passwordConfirm: password };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([
        [
            'a missing current password',
            { currentPassword: '' },
            'currentPassword',
            'Please enter your current password.'
        ],
        [
            'a weak new password',
            { password: 'short', passwordConfirm: 'short' },
            'password',
            'Password must be 12-60 characters and include an uppercase letter, a lowercase letter, a number, and a special character.'
        ],
        ['an empty confirmation', { passwordConfirm: '' }, 'passwordConfirm', 'Please confirm your password.'],
        [
            'a confirmation that differs',
            { passwordConfirm: 'Different-Pass-1!' },
            'passwordConfirm',
            'Passwords do not match.'
        ],
        [
            'reusing the current password',
            { currentPassword: password },
            'password',
            'New password must be different from your current password.'
        ]
    ])('rejects %s', (_, change, field, message) => {
        expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
    });
});
