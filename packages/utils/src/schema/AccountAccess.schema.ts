// NPM Modules
import { z } from 'zod';

// Custom Modules
import AccountRole from '../enums/AccountRole.enum';

/** The form for setting an account's platform role. `null` removes it. */
export const accountAccessSchema = z.object({
    role: z.enum([AccountRole.PlatformAdmin, AccountRole.PlatformAgent], 'Please select a role.').nullable()
});

export type AccountAccess = z.infer<typeof accountAccessSchema>;
