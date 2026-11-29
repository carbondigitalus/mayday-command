// NPM Modules
import { z } from 'zod';

export const loginSchema = z.object({
    email: z.email('Please enter a valid email.').toLowerCase(),
    password: z.string().min(1, 'Please enter your password.')
});

export type Login = z.infer<typeof loginSchema>;
