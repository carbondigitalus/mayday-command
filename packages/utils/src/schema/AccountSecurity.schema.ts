// NPM Modules
import { z } from 'zod';

// Custom Modules
import { passwordSchema } from './shared/Password.schema';

export const accountSecuritySchema = z
    .object({
        /** Not held to the strength rule: an older account may have a weaker password than is allowed today. */
        currentPassword: z.string().min(1, 'Please enter your current password.'),
        password: passwordSchema,
        passwordConfirm: z.string().min(1, 'Please confirm your password.')
    })
    .refine((data) => data.password === data.passwordConfirm, {
        message: 'Passwords do not match.',
        path: ['passwordConfirm']
    })
    .refine((data) => data.password !== data.currentPassword, {
        message: 'New password must be different from your current password.',
        path: ['password']
    });

export type AccountSecurity = z.infer<typeof accountSecuritySchema>;
