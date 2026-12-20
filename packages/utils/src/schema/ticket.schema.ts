// NPM Modules
import { z } from 'zod';

// Custom Modules
import TicketPriority from '../enums/TicketPriority.enum';
import TicketType from '../enums/TicketType.enum';

/** The create ticket form's text fields. Attachments are checked separately, as they are files. The team is optional,
 * and so are the requester, assignee and ticket tags that only staff send. The API checks everything else again. */
export const ticketCreateSchema = z.object({
    assignedAccountID: z.string().optional(),
    body: z.string().trim().min(1, 'Please write a message.'),
    organizationID: z.string().min(1, 'Please choose an organization.'),
    priority: z.enum(TicketPriority),
    requesterID: z.string().optional(),
    subject: z.string().trim().min(1, 'Please enter a subject.'),
    teamID: z.string().optional(),
    ticketTagIDList: z.array(z.string()).optional(),
    type: z.enum(TicketType)
});

export type TicketCreate = z.infer<typeof ticketCreateSchema>;

/** The reply form's text. Attachments are checked separately, as they are files. `isInternal` is for staff only. */
export const ticketMessageSchema = z.object({
    body: z.string().trim().min(1, 'Please write a message.'),
    isInternal: z.boolean().optional()
});

export type TicketMessage = z.infer<typeof ticketMessageSchema>;
