// NPM Modules
import { z } from 'zod';

// Custom Modules
import AccountRole from '../enums/AccountRole.enum';

/** The form for setting an account's role. */
export const accountAccessSchema = z.object({
    role: z.enum(AccountRole, 'Please select a role.')
});

export type AccountAccess = z.infer<typeof accountAccessSchema>;
