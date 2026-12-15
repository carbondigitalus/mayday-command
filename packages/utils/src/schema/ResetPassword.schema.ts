// NPM Modules
import { z } from 'zod';

// Custom Modules
import { passwordSchema } from './shared/Password.schema';

export const resetPasswordSchema = z
    .object({
        password: passwordSchema,
        passwordConfirm: z.string().min(1, 'Please confirm your password.')
    })
    .refine((data) => data.password === data.passwordConfirm, {
        message: 'Passwords do not match.',
        path: ['passwordConfirm']
    });

export type ResetPassword = z.infer<typeof resetPasswordSchema>;
