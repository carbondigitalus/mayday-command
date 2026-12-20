// Custom Modules
import TicketPriority from '../../../src/enums/TicketPriority.enum';
import TicketType from '../../../src/enums/TicketType.enum';
import { flattenZodError } from '../../../src/schema/shared/ZodErrorFormatter';
import { ticketCreateSchema, ticketMessageSchema } from '../../../src/schema/ticket.schema';

describe('ticketCreateSchema', () => {
    const valid = {
        body: ' It stopped. ',
        organizationID: 'org-1',
        priority: TicketPriority.Normal,
        subject: ' Printer offline ',
        type: TicketType.General
    };

    it('accepts a complete form, trimming the text and allowing no team', () => {
        expect(ticketCreateSchema.parse(valid)).toEqual({ ...valid, body: 'It stopped.', subject: 'Printer offline' });
    });

    it('rejects missing fields', () => {
        const result = ticketCreateSchema.safeParse({ ...valid, body: ' ', organizationID: '', subject: '' });

        expect(result.error && flattenZodError(result.error)).toEqual({
            body: 'Please write a message.',
            organizationID: 'Please choose an organization.',
            subject: 'Please enter a subject.'
        });
    });

    it('rejects a priority or type that does not exist', () => {
        expect(ticketCreateSchema.safeParse({ ...valid, priority: 'someday' }).success).toBe(false);
        expect(ticketCreateSchema.safeParse({ ...valid, type: 'chore' }).success).toBe(false);
    });

    it('accepts the requester, assignee and ticket tags that staff send', () => {
        const staffFields = {
            assignedAccountID: 'acc-2',
            requesterID: 'acc-1',
            ticketTagIDList: ['ticket-tag-1', 'ticket-tag-2']
        };

        expect(ticketCreateSchema.parse({ ...valid, ...staffFields })).toMatchObject(staffFields);
    });
});

describe('ticketMessageSchema', () => {
    it('accepts a message, trimming it, with or without the internal flag', () => {
        expect(ticketMessageSchema.parse({ body: ' Hello ' })).toEqual({ body: 'Hello' });
        expect(ticketMessageSchema.parse({ body: 'Note', isInternal: true })).toEqual({
            body: 'Note',
            isInternal: true
        });
    });

    it('rejects an empty message', () => {
        const result = ticketMessageSchema.safeParse({ body: '  ' });

        expect(result.error && flattenZodError(result.error)).toEqual({ body: 'Please write a message.' });
    });
});
