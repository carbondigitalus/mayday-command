// NPM Modules
import { z } from 'zod';

export const accountDetailsSchema = z.object({
    firstName: z.string().min(1, 'Please enter a first name.'),
    lastName: z.string().min(1, 'Please enter a last name.')
});

export type AccountDetails = z.infer<typeof accountDetailsSchema>;
