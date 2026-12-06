// NPM Modules
import { z } from 'zod';

/** The tag forms. Only checks that both fields are filled in; the API checks the slug's format. */
export const tagSchema = z.object({
    label: z.string().trim().min(1, 'Please enter a label.'),
    slug: z.string().trim().min(1, 'Please enter a slug.')
});

export type TagForm = z.infer<typeof tagSchema>;
