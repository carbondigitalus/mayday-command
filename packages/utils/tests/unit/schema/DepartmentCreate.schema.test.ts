// Custom Modules
import { departmentCreateSchema } from '../../../src/schema/DepartmentCreate.schema';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';

describe('departmentCreateSchema', () => {
    it('accepts a complete form, trimming both fields', () => {
        expect(departmentCreateSchema.parse({ code: ' hr ', name: ' HR ' })).toEqual({ code: 'hr', name: 'HR' });
    });

    it('rejects blank fields', () => {
        const result = departmentCreateSchema.safeParse({ code: ' ', name: '' });

        expect(result.error && flattenZodError(result.error)).toEqual({
            code: 'Please enter a department code.',
            name: 'Please enter a department name.'
        });
    });
});
