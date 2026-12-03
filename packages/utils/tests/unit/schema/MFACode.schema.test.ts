// Custom Modules
import { mfaCodeSchema } from '../../../src/schema/MFACode.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

/** The field errors for `value`, empty when the schema accepts it. */
function errorsFor(value: unknown) {
    const result = mfaCodeSchema.safeParse(value);

    return result.success ? {} : flattenZodError(result.error);
}

describe('mfaCodeSchema', () => {
    const valid = { oneTimePasscode: '012345' };

    it('accepts a complete form', () => {
        expect(errorsFor(valid)).toEqual({});
    });

    it.each([
        ['five digits', { oneTimePasscode: '12345' }, 'oneTimePasscode', 'Please enter the 6-digit code.'],
        ['seven digits', { oneTimePasscode: '1234567' }, 'oneTimePasscode', 'Please enter the 6-digit code.'],
        ['letters', { oneTimePasscode: '12345a' }, 'oneTimePasscode', 'Please enter the 6-digit code.']
    ])('rejects %s', (_, change, field, message) => {
        expect(errorsFor({ ...valid, ...change })).toMatchObject({ [field]: message });
    });
});
