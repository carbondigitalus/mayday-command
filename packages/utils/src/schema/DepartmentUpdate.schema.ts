// NPM Modules
import { z } from 'zod';

// Custom Modules
import { departmentCreateSchema } from './DepartmentCreate.schema';

/** The edit department form: the create form's fields, plus whether the department is active. */
export const departmentUpdateSchema = departmentCreateSchema.extend({ isActive: z.boolean() });

export type DepartmentUpdate = z.infer<typeof departmentUpdateSchema>;
