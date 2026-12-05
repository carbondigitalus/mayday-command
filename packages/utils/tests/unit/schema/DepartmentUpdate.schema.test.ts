// Custom Modules
import { departmentUpdateSchema } from '../../../src/schema/DepartmentUpdate.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

describe('departmentUpdateSchema', () => {
    it('accepts a complete form, trimming the text', () => {
        expect(departmentUpdateSchema.parse({ code: ' hr ', isActive: false, name: ' HR ' })).toEqual({
            code: 'hr',
            isActive: false,
            name: 'HR'
        });
    });

    it('rejects blank fields', () => {
        const result = departmentUpdateSchema.safeParse({ code: '', isActive: true, name: ' ' });

        expect(result.error && flattenZodError(result.error)).toEqual({
            code: 'Please enter a department code.',
            name: 'Please enter a department name.'
        });
    });
});
