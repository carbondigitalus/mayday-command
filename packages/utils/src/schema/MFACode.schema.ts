// NPM Modules
import { z } from 'zod';

export const mfaCodeSchema = z.object({
    oneTimePasscode: z.string().regex(/^\d{6}$/, 'Please enter the 6-digit code.')
});

export type MFACode = z.infer<typeof mfaCodeSchema>;
