// Custom Modules
import { teamCreateSchema } from '../../../src/schema/TeamCreate.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

describe('teamCreateSchema', () => {
    it('accepts a complete form, trimming both fields', () => {
        expect(teamCreateSchema.parse({ code: ' hr ', name: ' HR ' })).toEqual({ code: 'hr', name: 'HR' });
    });

    it('rejects blank fields', () => {
        const result = teamCreateSchema.safeParse({ code: ' ', name: '' });

        expect(result.error && flattenZodError(result.error)).toEqual({
            code: 'Please enter a team code.',
            name: 'Please enter a team name.'
        });
    });
});
