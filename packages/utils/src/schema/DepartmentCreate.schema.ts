// NPM Modules
import { z } from 'zod';

/** The create department form. Only checks that both fields are filled in; the API checks the code's format. */
export const departmentCreateSchema = z.object({
    code: z.string().trim().min(1, 'Please enter a department code.'),
    name: z.string().trim().min(1, 'Please enter a department name.')
});

export type DepartmentCreate = z.infer<typeof departmentCreateSchema>;
