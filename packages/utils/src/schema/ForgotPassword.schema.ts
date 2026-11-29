// NPM Modules
import { z } from 'zod';

export const forgotPasswordSchema = z.object({
    email: z.email('Please enter a valid email.').toLowerCase()
});

export type ForgotPassword = z.infer<typeof forgotPasswordSchema>;
