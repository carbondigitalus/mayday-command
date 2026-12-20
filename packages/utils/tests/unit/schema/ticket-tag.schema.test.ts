// Custom Modules
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';
import { ticketTagSchema } from '../../../src/schema/ticket-tag.schema';

describe('ticketTagSchema', () => {
    it('accepts a complete form, trimming both fields', () => {
        expect(ticketTagSchema.parse({ label: ' Urgent ', slug: ' urgent ' })).toEqual({
            label: 'Urgent',
            slug: 'urgent'
        });
    });

    it('rejects blank fields', () => {
        const result = ticketTagSchema.safeParse({ label: ' ', slug: '' });

        expect(result.error && flattenZodError(result.error)).toEqual({
            label: 'Please enter a label.',
            slug: 'Please enter a slug.'
        });
    });
});
