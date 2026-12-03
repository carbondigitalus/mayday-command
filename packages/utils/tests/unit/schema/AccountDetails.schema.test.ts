// Custom Modules
import { accountDetailsSchema } from '../../../src/schema/AccountDetails.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = accountDetailsSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('accountDetailsSchema', () => {
    const valid = { firstName: 'Jane', lastName: 'Doe' };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([
        ['an empty first name', { firstName: '' }, 'firstName', 'Please enter a first name.'],
        ['an empty last name', { lastName: '' }, 'lastName', 'Please enter a last name.']
    ])('rejects %s', (_, change, field, message) => {
        expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
    });
});
