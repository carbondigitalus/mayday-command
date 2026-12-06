// NPM Modules
import { render, screen, within } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TicketAttachments from '@/components/molecules/ticket-attachments.molecule';

const sam = { firstName: 'Sam', id: 'a', lastName: 'Staff' };

describe('TicketAttachments', () => {
    it('says when there are none', () => {
        render(<TicketAttachments messageList={[{ author: sam, body: 'Hi', id: 'm1' }]} />);

        expect(screen.getByText('This ticket has no attachments.')).toBeTruthy();
    });

    it('lists every file with its size, who added it, and when, marking those on internal notes', () => {
        render(
            <TicketAttachments
                messageList={[
                    {
                        attachmentList: [{ fileName: 'photo.png', id: 'asset-1', size: 3 * 1024 * 1024 }],
                        author: sam,
                        createdOn: new Date('2026-12-01T10:00:00Z'),
                        id: 'm1'
                    },
                    {
                        attachmentList: [
                            { fileName: 'log.txt', id: 'asset-2', size: 10 },
                            { fileName: 'more.txt', id: 'asset-3', size: 2048 }
                        ],
                        author: { firstName: 'Jane', id: 'b', lastName: 'Customer' },
                        id: 'm2',
                        isInternal: true
                    },
                    { author: sam, body: 'No files.', id: 'm3' }
                ]}
            />
        );

        const rows = screen.getAllByRole('row').slice(1);

        expect(rows).toHaveLength(3);
        expect(within(rows[0]).getByRole('link', { name: 'photo.png' }).getAttribute('href')).toMatch(
            /\/asset\/asset-1$/
        );
        expect(within(rows[0]).getByText('3.0 MB')).toBeTruthy();
        expect(within(rows[0]).getByText('Sam Staff')).toBeTruthy();
        expect(within(rows[0]).queryByText('Internal note')).toBeNull();
        expect(within(rows[1]).getByText('Internal note')).toBeTruthy();
        expect(within(rows[1]).getByText('Jane Customer')).toBeTruthy();
        expect(within(rows[2]).getByText('2 KB')).toBeTruthy();
    });
});
