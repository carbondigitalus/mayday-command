// NPM Modules
import { z } from 'zod';

export const organizationDetailsSchema = z.object({
    name: z.string().min(1, 'Please enter an organization name.')
});

export type OrganizationDetails = z.infer<typeof organizationDetailsSchema>;
