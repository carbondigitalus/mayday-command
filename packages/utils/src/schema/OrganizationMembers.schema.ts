// NPM Modules
import { z } from 'zod';

// Custom Modules
import AccountRole from '../enums/AccountRole.enum';

/** The form for inviting someone into an organization. */
export const organizationMembersSchema = z.object({
    invitedEmail: z.email('Please enter a valid email.'),
    role: z.enum([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember], 'Please select a role.')
});

export type OrganizationMembers = z.infer<typeof organizationMembersSchema>;
