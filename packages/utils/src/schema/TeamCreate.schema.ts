// NPM Modules
import { z } from 'zod';

/** The create team form. Only checks that both fields are filled in; the API checks the code's format. */
export const teamCreateSchema = z.object({
    code: z.string().trim().min(1, 'Please enter a team code.'),
    name: z.string().trim().min(1, 'Please enter a team name.')
});

export type TeamCreate = z.infer<typeof teamCreateSchema>;
