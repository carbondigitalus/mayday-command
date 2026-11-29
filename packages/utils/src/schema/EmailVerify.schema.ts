// NPM Modules
import { z } from 'zod';

export const emailVerifySchema = z.object({
    oneTimePasscode: z.string().regex(/^\d{6}$/, 'Please enter the 6-digit code.')
});

export type EmailVerify = z.infer<typeof emailVerifySchema>;
