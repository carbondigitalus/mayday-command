// NPM Modules
import { z } from 'zod';

// Custom Modules
import { flattenZodError } from '../../../../src/schema/shared/ZodErrorFormatter';

/** The error `schema` reports for `value`. */
function errorFrom(schema: z.ZodType, value: unknown) {
    const result = schema.safeParse(value);

    if (result.success) {
        throw new Error('Expected the value to be rejected.');
    }

    return result.error;
}

describe('flattenZodError', () => {
    it('keys nested messages by their dot-joined path', () => {
        const schema = z.object({ services: z.array(z.object({ pageURL: z.url('Bad URL.') })) });

        expect(flattenZodError(errorFrom(schema, { services: [{ pageURL: 'nope' }] }))).toEqual({
            'services.0.pageURL': 'Bad URL.'
        });
    });

    it('keeps only the first message for a field', () => {
        const schema = z.object({
            name: z
                .string()
                .min(3, 'Too short.')
                .regex(/^[a-z]+$/, 'Letters only.')
        });

        expect(flattenZodError(errorFrom(schema, { name: '1' }))).toEqual({ name: 'Too short.' });
    });

    it('leaves out errors that belong to no field', () => {
        expect(flattenZodError(errorFrom(z.string('Not text.'), 1))).toEqual({});
    });
});
