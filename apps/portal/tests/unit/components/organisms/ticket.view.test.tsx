// NPM Modules
import { render, screen, waitFor, within } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import TicketView from '@/components/organisms/ticket.view';

const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

/** The tabs, which have their own tests, as plain labels. */
jest.mock('@/components/molecules/url-tabs.molecule', () => ({
    __esModule: true,
    default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('@heroui/react', () => ({
    ...jest.requireActual('@heroui/react'),
    Tab: ({ title }: { title?: string }) => <span>{title}</span>
}));

/** The Markdown renderer, which has its own tests, as plain text. */
jest.mock('@/components/atoms/markdown.atom', () => ({
    __esModule: true,
    default: ({ children }: { children: string }) => <p>{children}</p>
}));

/** The reply form, which has its own tests. It lets a test report a sent reply. */
jest.mock('@/components/molecules/forms/ticket/reply.molecule', () => ({
    __esModule: true,
    default: ({ onSent, ticketID }: { onSent: () => void; ticketID: string }) => (
        <button onClick={onSent} type='button'>
            reply form for {ticketID}
        </button>
    )
}));

/** The details panel, which has its own tests. It lets a test report a saved ticket. */
jest.mock('@/components/molecules/forms/ticket/details.molecule', () => ({
    __esModule: true,
    default: ({
        onSaved,
        ticket
    }: {
        onSaved: (ticket: { number: number; subject: string }) => void;
        ticket: { subject: string };
    }) => (
        <button onClick={() => onSaved({ ...ticket, number: 42, subject: 'Renamed' })} type='button'>
            details for {ticket.subject}
        </button>
    )
}));

const sam = { firstName: 'Sam', id: 'a', lastName: 'Staff' };

const ticket = {
    assignedAccount: sam,
    assignedDepartment: { code: 'it', id: 'd', isActive: true, name: 'IT' },
    createdOn: new Date('2026-12-01T10:00:00Z'),
    eventList: [
        { actor: sam, createdOn: new Date('2026-12-01T10:00:00Z'), id: 'e1', type: TicketEventType.Created },
        {
            actor: sam,
            createdOn: new Date('2026-12-01T12:00:00Z'),
            fromValue: 'open',
            id: 'e2',
            toValue: 'pending',
            type: TicketEventType.StatusChanged
        }
    ],
    id: 'ticket-1',
    messageList: [
        {
            attachmentList: [{ fileName: 'photo.png', id: 'asset-1', size: 3 * 1024 * 1024 }],
            author: { firstName: 'Jane', id: 'b', lastName: 'Customer' },
            body: 'The printer is down.',
            createdOn: new Date('2026-12-01T10:00:00Z'),
            id: 'm1'
        },
        {
            attachmentList: [{ fileName: 'log.txt', id: 'asset-2', size: 10 }],
            author: sam,
            body: 'Looks like the fuse.',
            createdOn: new Date('2026-12-01T11:00:00Z'),
            id: 'm2',
            isInternal: true
        },
        { author: sam, body: 'No dates here.', id: 'm3' }
    ],
    number: 42,
    organization: { id: 'o', name: 'Acme' },
    priority: TicketPriority.Urgent,
    requester: { email: 'jane@example.com', firstName: 'Jane', id: 'b', lastName: 'Customer' },
    status: TicketStatus.Open,
    subject: 'Printer offline',
    tagList: [{ id: 't', label: 'Needs parts' }],
    type: TicketType.Incident,
    updatedOn: new Date('2026-12-01T12:00:00Z')
};

describe('TicketView', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockResolvedValue({ data: { data: ticket } });
    });

    it('shows the conversation in time order, with notes, attachments and changes', async () => {
        render(<TicketView ticketID='ticket-1' />);

        expect(await screen.findByRole('heading', { name: '#42 Printer offline' })).toBeTruthy();
        expect(mockAxios).toHaveBeenCalledWith(expect.objectContaining({ method: 'get' }));

        const conversation = screen.getByRole('list', { name: 'Conversation' });
        const items = within(conversation).getAllByRole('listitem', {
            hidden: false
        });
        const text = items.map((item) => item.textContent);

        expect(text.findIndex((line) => line?.includes('The printer is down.'))).toBeLessThan(
            text.findIndex((line) => line?.includes('Looks like the fuse.'))
        );
        expect(within(conversation).getByText('Internal note')).toBeTruthy();
        expect(screen.getByText(/changed the status from Open to Pending/)).toBeTruthy();
        expect(screen.queryByText(/created the ticket/)).toBeNull();
        expect(within(conversation).getByRole('link', { name: 'photo.png' }).getAttribute('href')).toMatch(
            /\/asset\/asset-1$/
        );
        expect(screen.getAllByText('1 attachment')).toHaveLength(2);
        expect(screen.getByText('(3.0 MB)')).toBeTruthy();
        expect(screen.getByText('(1 KB)')).toBeTruthy();
    });

    it('shows the details panel, and swaps in the ticket it saves', async () => {
        render(<TicketView ticketID='ticket-1' />);

        await screen.findByRole('heading', { name: '#42 Printer offline' });
        screen.getByRole('button', { name: 'details for Printer offline' }).click();

        expect(await screen.findByRole('heading', { name: '#42 Renamed' })).toBeTruthy();
    });

    it('counts the attachments on a message', async () => {
        mockAxios.mockResolvedValue({
            data: {
                data: {
                    ...ticket,
                    messageList: [
                        {
                            attachmentList: [
                                { fileName: 'a.png', id: 'x1', size: 10 },
                                { fileName: 'b.png', id: 'x2', size: 10 }
                            ],
                            author: sam,
                            body: 'Two files.',
                            id: 'm9'
                        }
                    ]
                }
            }
        });
        render(<TicketView ticketID='ticket-1' />);

        expect(await screen.findByText('2 attachments')).toBeTruthy();
    });

    it('names the tabs, counting the files on the Attachments one', async () => {
        render(<TicketView ticketID='ticket-1' />);

        expect(await screen.findByText('Details')).toBeTruthy();
        expect(screen.getByText('Attachments (2)')).toBeTruthy();
    });

    it('shows the conversation and reply box on the Details tab, and not the file list', async () => {
        render(<TicketView ticketID='ticket-1' />);

        const details = await screen.findByRole('region', { name: 'Details' });

        expect(within(details).getByRole('list', { name: 'Conversation' })).toBeTruthy();
        expect(screen.queryByRole('region', { name: 'Attachments' })).toBeNull();
    });

    it('shows the file list on the Attachments tab, keeping the reply box mounted', async () => {
        render(<TicketView tab='attachments' ticketID='ticket-1' />);

        const attachments = await screen.findByRole('region', { name: 'Attachments' });

        expect(within(attachments).getByRole('grid', { name: 'All attachments' })).toBeTruthy();
        expect(within(attachments).getByRole('link', { name: 'log.txt' })).toBeTruthy();
        expect(screen.queryByRole('region', { name: 'Details' })).toBeNull();
        expect(screen.getByRole('button', { hidden: true, name: 'reply form for ticket-1' })).toBeTruthy();
    });

    it('shows Details for a tab it does not know', async () => {
        render(<TicketView tab='nonsense' ticketID='ticket-1' />);

        expect(await screen.findByRole('region', { name: 'Details' })).toBeTruthy();
    });

    it('shows the reply form, and reloads the ticket when a reply is sent', async () => {
        render(<TicketView ticketID='ticket-1' />);

        const button = await screen.findByRole('button', { name: 'reply form for ticket-1' });

        mockAxios.mockClear();
        button.click();

        await waitFor(() => expect(mockAxios).toHaveBeenCalledTimes(1));
    });

    it('replaces the reply form with a note when the ticket is locked', async () => {
        mockAxios.mockResolvedValue({ data: { data: { ...ticket, status: TicketStatus.Locked } } });
        render(<TicketView ticketID='ticket-1' />);

        expect(await screen.findByText(/This ticket is locked/)).toBeTruthy();
        expect(screen.queryByRole('button', { name: /reply form/ })).toBeNull();
    });

    it('shows the API error', async () => {
        mockAxios.mockRejectedValue({ response: { data: { message: 'Ticket not found.' } } });
        render(<TicketView ticketID='ticket-1' />);

        expect(await screen.findByRole('alert')).toBeTruthy();
    });

    it('waits for an ID, then loads when it arrives', async () => {
        const { rerender } = render(<TicketView ticketID='' />);

        expect(mockAxios).not.toHaveBeenCalled();

        rerender(<TicketView ticketID='ticket-1' />);

        expect(await screen.findByRole('heading', { name: '#42 Printer offline' })).toBeTruthy();
    });

    it('leaves out the reply box when a customer’s organization is deactivated', async () => {
        mockAxios.mockResolvedValue({
            data: { data: { ...ticket, organization: { id: 'o', isActive: false, name: 'Acme' } } }
        });
        render(<TicketView ticketID='ticket-1' />);

        expect(await screen.findByText('This organization is deactivated, so this ticket is read only.')).toBeTruthy();
        expect(screen.queryByRole('button', { name: 'reply form for ticket-1' })).toBeNull();
    });
});
