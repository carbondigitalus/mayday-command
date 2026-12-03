// Custom Modules
import { organizationDetailsSchema } from '../../../src/schema/OrganizationDetails.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = organizationDetailsSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('organizationDetailsSchema', () => {
    const valid = { name: 'A' };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([['an empty name', { name: '' }, 'name', 'Please enter an organization name.']])(
        'rejects %s',
        (_, change, field, message) => {
            expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
        }
    );
});
