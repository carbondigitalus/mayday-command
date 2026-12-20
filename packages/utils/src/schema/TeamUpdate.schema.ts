// NPM Modules
import { z } from 'zod';

// Custom Modules
import { teamCreateSchema } from './TeamCreate.schema';

/** The edit team form: the create form's fields, plus whether the team is active. */
export const teamUpdateSchema = teamCreateSchema.extend({ isActive: z.boolean() });

export type TeamUpdate = z.infer<typeof teamUpdateSchema>;
