// NPM Modules
import { ValidationPipe } from '@nestjs/common';

// Custom Modules
import TicketCreateDTO from 'src/ticket/dto/create.dto';
import TicketMessageDTO from 'src/ticket/dto/message.dto';
import TicketQueryDTO from 'src/ticket/dto/query.dto';
import TicketUpdateDTO from 'src/ticket/dto/update.dto';

/** The same validation the app applies to every request. */
const pipe = new ValidationPipe({ whitelist: true });

const organizationID = '0f1e2d3c-4b5a-4968-8776-655443322110';
const ticketTagID = '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d';
const otherTicketTagID = '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e';

describe('TicketCreateDTO', () => {
    const base = { body: 'Water is coming through the ceiling.', organizationID, subject: 'Leak in unit 4B' };

    it('keeps the ticket fields and strips anything else', async () => {
        const body: unknown = await pipe.transform(
            { ...base, priority: 'urgent', status: 'closed', type: 'incident' },
            { metatype: TicketCreateDTO, type: 'body' }
        );

        expect(body).toEqual({ ...base, priority: 'urgent', type: 'incident' });
    });

    it.each([
        ['one ticket tag, sent as text', ticketTagID],
        ['several ticket tags, sent as a list', [ticketTagID, otherTicketTagID]]
    ])('accepts %s', async (_name, ticketTagIDList) => {
        const body: unknown = await pipe.transform(
            { ...base, ticketTagIDList },
            { metatype: TicketCreateDTO, type: 'body' }
        );

        expect(body).toEqual({ ...base, ticketTagIDList });
    });

    it.each([
        ['a missing subject', { ...base, subject: '' }],
        ['a missing first message', { ...base, body: '' }],
        ['an organization ID that is not a UUID', { ...base, organizationID: 'org-1' }],
        ['an unknown type', { ...base, type: 'unspecified' }],
        ['an unknown priority', { ...base, priority: 'critical' }],
        ['a ticket tag ID that is not a UUID', { ...base, ticketTagIDList: [ticketTagID, 'ticket-tag-2'] }]
    ])('refuses %s (400)', async (_name, data) => {
        await expect(pipe.transform(data, { metatype: TicketCreateDTO, type: 'body' })).rejects.toThrow();
    });
});

describe('TicketUpdateDTO', () => {
    it('keeps the editable fields and strips the rest', async () => {
        const body: unknown = await pipe.transform(
            { id: 'ticket-2', number: 9, priority: 'high', status: 'pending', subject: 'New subject', type: 'bug' },
            { metatype: TicketUpdateDTO, type: 'body' }
        );

        expect(body).toEqual({ priority: 'high', status: 'pending', type: 'bug' });
    });

    it('accepts null to clear the team and assignee', async () => {
        const body: unknown = await pipe.transform(
            { assignedAccountID: null, teamID: null },
            { metatype: TicketUpdateDTO, type: 'body' }
        );

        expect(body).toEqual({ assignedAccountID: null, teamID: null });
    });

    it.each([
        ['an unknown status', { status: 'archived' }],
        ['ticket tags that are not a list', { ticketTagIDList: ticketTagID }],
        ['a ticket tag ID that is not a UUID', { ticketTagIDList: ['ticket-tag-1'] }]
    ])('refuses %s (400)', async (_name, data) => {
        await expect(pipe.transform(data, { metatype: TicketUpdateDTO, type: 'body' })).rejects.toThrow();
    });
});

describe('TicketMessageDTO', () => {
    it('accepts the text form of a boolean, as form data sends it', async () => {
        const body: unknown = await pipe.transform(
            { body: 'Checking on it.', isInternal: 'true' },
            { metatype: TicketMessageDTO, type: 'body' }
        );

        expect(body).toEqual({ body: 'Checking on it.', isInternal: 'true' });
    });

    it.each([
        ['an empty reply', { body: '' }],
        ['an internal flag that is not a boolean', { body: 'Hi', isInternal: 'yes' }]
    ])('refuses %s (400)', async (_name, data) => {
        await expect(pipe.transform(data, { metatype: TicketMessageDTO, type: 'body' })).rejects.toThrow();
    });
});

describe('TicketQueryDTO', () => {
    it('keeps the known filters and strips anything else', async () => {
        const query: unknown = await pipe.transform(
            { assignee: 'mine', limit: '50', page: '2', search: '#1042', sort: 'subject', status: 'open' },
            { metatype: TicketQueryDTO, type: 'query' }
        );

        expect(query).toEqual({ assignee: 'mine', limit: '50', page: '2', search: '#1042', status: 'open' });
    });

    it('accepts mine as a team', async () => {
        const query: unknown = await pipe.transform({ teamID: 'mine' }, { metatype: TicketQueryDTO, type: 'query' });

        expect(query).toEqual({ teamID: 'mine' });
    });

    it('accepts active as a status', async () => {
        const query: unknown = await pipe.transform({ status: 'active' }, { metatype: TicketQueryDTO, type: 'query' });

        expect(query).toEqual({ status: 'active' });
    });

    it.each([
        ['a page that is not a number', { page: 'two' }],
        ['an unknown status', { status: 'archived' }],
        ['a team ID that is not text', { teamID: ['team-1'] }]
    ])('refuses %s (400)', async (_name, data) => {
        await expect(pipe.transform(data, { metatype: TicketQueryDTO, type: 'query' })).rejects.toThrow();
    });
});
