// NPM Modules
import { z } from 'zod';

const passwordFormat = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+.]).{12,60}$/;

export const passwordSchema = z
    .string()
    .regex(
        passwordFormat,
        'Password must be 12-60 characters and include an uppercase letter, a lowercase letter, a number, and a special character.'
    );

export type Password = z.infer<typeof passwordSchema>;
