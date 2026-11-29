// NPM Modules
import { z } from 'zod';

// Custom Modules
import { entityNameSchema } from './shared/EntityName.schema';

export const organizationCreateSchema = z.object({
    name: entityNameSchema
});

export type OrganizationCreate = z.infer<typeof organizationCreateSchema>;
