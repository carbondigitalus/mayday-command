// Custom Modules
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';
import { tagSchema } from '../../../src/schema/tag.schema';

describe('tagSchema', () => {
    it('accepts a complete form, trimming both fields', () => {
        expect(tagSchema.parse({ label: ' Urgent ', slug: ' urgent ' })).toEqual({ label: 'Urgent', slug: 'urgent' });
    });

    it('rejects blank fields', () => {
        const result = tagSchema.safeParse({ label: ' ', slug: '' });

        expect(result.error && flattenZodError(result.error)).toEqual({
            label: 'Please enter a label.',
            slug: 'Please enter a slug.'
        });
    });
});
