// Custom Modules
import { organizationCreateSchema } from '../../../src/schema/OrganizationCreate.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = organizationCreateSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('organizationCreateSchema', () => {
    const valid = { name: 'Acme 2' };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([['a short name', { name: 'Ac' }, 'name', 'Name should be at least 3 characters.']])(
        'rejects %s',
        (_, change, field, message) => {
            expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
        }
    );
});
