// Custom Modules
import { registerSchema } from '../../../src/schema/Register.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

const password = 'Sup3rSecure!';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = registerSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('registerSchema', () => {
    const valid = {
        email: 'jane@example.com',
        firstName: 'Jane',
        lastName: 'Doe',
        password,
        passwordConfirm: password
    };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([
        ['a malformed email', { email: 'jane' }, 'email', 'Please enter a valid email.'],
        ['an empty first name', { firstName: '' }, 'firstName', 'Your first name is required.'],
        ['an empty last name', { lastName: '' }, 'lastName', 'Your last name is required.'],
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

    it('lowercases the email', () => {
        expect(registerSchema.parse({ ...valid, email: 'Jane@Example.COM' })).toMatchObject({
            email: 'jane@example.com'
        });
    });
});
