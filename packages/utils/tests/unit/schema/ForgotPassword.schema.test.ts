// Custom Modules
import { forgotPasswordSchema } from '../../../src/schema/ForgotPassword.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = forgotPasswordSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('forgotPasswordSchema', () => {
    const valid = { email: 'jane@example.com' };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([['a malformed email', { email: 'jane' }, 'email', 'Please enter a valid email.']])(
        'rejects %s',
        (_, change, field, message) => {
            expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
        }
    );

    it('lowercases the email', () => {
        expect(forgotPasswordSchema.parse({ ...valid, email: 'Jane@Example.COM' })).toMatchObject({
            email: 'jane@example.com'
        });
    });
});
