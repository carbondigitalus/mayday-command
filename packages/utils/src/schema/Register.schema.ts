// NPM Modules
import { z } from 'zod';

// Custom Modules
import { passwordSchema } from './shared/Password.schema';

export const registerSchema = z
    .object({
        email: z.email('Please enter a valid email.').toLowerCase(),
        firstName: z.string().min(1, 'Your first name is required.'),
        lastName: z.string().min(1, 'Your last name is required.'),
        password: passwordSchema,
        passwordConfirm: z.string().min(1, 'Please confirm your password.')
    })
    .refine((data) => data.password === data.passwordConfirm, {
        message: 'Passwords do not match.',
        path: ['passwordConfirm']
    });

export type Register = z.infer<typeof registerSchema>;
