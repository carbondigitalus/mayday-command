// Custom Modules
import { loginSchema } from '../../../src/schema/Login.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = loginSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('loginSchema', () => {
    const valid = { email: 'jane@example.com', password: 'weak' };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([
        ['a malformed email', { email: 'jane' }, 'email', 'Please enter a valid email.'],
        ['an empty password', { password: '' }, 'password', 'Please enter your password.']
    ])('rejects %s', (_, change, field, message) => {
        expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
    });

    it('lowercases the email', () => {
        expect(loginSchema.parse({ ...valid, email: 'Jane@Example.COM' })).toMatchObject({ email: 'jane@example.com' });
    });
});
