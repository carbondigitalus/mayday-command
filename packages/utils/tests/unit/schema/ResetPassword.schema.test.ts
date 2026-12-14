// Custom Modules
import { resetPasswordSchema } from '../../../src/schema/ResetPassword.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

const password = 'Sup3rSecure!';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = resetPasswordSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('resetPasswordSchema', () => {
    const valid = { password, passwordConfirm: password };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([
        [
            'a weak password',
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
        ]
    ])('rejects %s', (_, change, field, message) => {
        expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
    });
});
