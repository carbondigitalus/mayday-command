// NPM Modules
import { act, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTicketTagsPage from '../../../../../src/pages/admin/ticket-tags';

/** Stands in for `axios`, which the page calls as a function with a config object. */
const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

/** Midday, so the date shown is the same in every time zone the tests run in. */
const ticketTags = [
    {
        id: 'ticket-tag-1',
        label: 'Needs parts',
        slug: 'needs-parts',
        ticketCount: 4,
        updatedOn: '2026-12-03T12:00:00.000Z'
    },
    { id: 'ticket-tag-2', label: 'Urgent', slug: 'urgent', ticketCount: 0 }
];

/** Renders the page and lets its load finish. */
async function renderPage() {
    await act(async () => {
        render(<AdminTicketTagsPage />);
    });
}

describe('AdminTicketTagsPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
    });

    it('requests the ticket tags and shows each in a table row', async () => {
        mockAxios.mockResolvedValueOnce({ data: { data: ticketTags } });

        await renderPage();

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket-tag`,
            withCredentials: true
        });
        expect(screen.getAllByRole('columnheader').map((column) => column.textContent)).toEqual([
            'Label',
            'Slug',
            'Tickets',
            'Last updated'
        ]);
        expect(
            screen
                .getAllByRole('row')
                .slice(1)
                .map((row) => Array.from(row.children).map((cell) => cell.textContent))
        ).toEqual([
            ['Needs parts', 'needs-parts', '4', '12/3/2026'],
            ['Urgent', 'urgent', '0', '']
        ]);
        expect(screen.getByRole('link', { name: 'Needs parts' }).getAttribute('href')).toBe(
            '/admin/ticket-tags/ticket-tag-1'
        );
    });

    it('links to the create form, even before the ticket tags arrive', () => {
        mockAxios.mockReturnValueOnce(new Promise(() => undefined));

        render(<AdminTicketTagsPage />);

        expect(screen.getByRole('link', { name: 'Create Ticket Tag' }).getAttribute('href')).toBe(
            '/admin/ticket-tags/create'
        );
    });

    it('says it is loading until the answer arrives', () => {
        mockAxios.mockReturnValueOnce(new Promise(() => undefined));

        render(<AdminTicketTagsPage />);

        expect(screen.getByText('Loading ticket tags...')).toBeTruthy();
    });

    it('says when there are no ticket tags', async () => {
        mockAxios.mockResolvedValueOnce({ data: { data: [] } });

        await renderPage();

        expect(screen.getByText('There are no ticket tags yet.')).toBeTruthy();
        expect(screen.queryByRole('grid')).toBeNull();
    });

    it('shows an error, and no empty message, when the load fails', async () => {
        const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Forbidden resource' } } });

        await renderPage();

        expect(screen.getByText('Forbidden resource')).toBeTruthy();
        expect(screen.queryByText('There are no ticket tags yet.')).toBeNull();
        log.mockRestore();
    });
});
