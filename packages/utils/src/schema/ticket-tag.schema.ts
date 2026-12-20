// NPM Modules
import { z } from 'zod';

/** The ticket tag forms. Only checks that both fields are filled in; the API checks the slug's format. */
export const ticketTagSchema = z.object({
    label: z.string().trim().min(1, 'Please enter a label.'),
    slug: z.string().trim().min(1, 'Please enter a slug.')
});

export type TicketTagForm = z.infer<typeof ticketTagSchema>;
