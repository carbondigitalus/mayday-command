// Custom Modules
import { teamUpdateSchema } from '../../../src/schema/TeamUpdate.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

describe('teamUpdateSchema', () => {
    it('accepts a complete form, trimming the text', () => {
        expect(teamUpdateSchema.parse({ code: ' hr ', isActive: false, name: ' HR ' })).toEqual({
            code: 'hr',
            isActive: false,
            name: 'HR'
        });
    });

    it('rejects blank fields', () => {
        const result = teamUpdateSchema.safeParse({ code: '', isActive: true, name: ' ' });

        expect(result.error && flattenZodError(result.error)).toEqual({
            code: 'Please enter a team code.',
            name: 'Please enter a team name.'
        });
    });
});
