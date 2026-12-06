// NPM Modules
import { act, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTagsPage from '../../../../../src/pages/admin/tags';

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
const tags = [
    {
        id: 'tag-1',
        label: 'Needs parts',
        slug: 'needs-parts',
        ticketCount: 4,
        updatedOn: '2026-12-03T12:00:00.000Z'
    },
    { id: 'tag-2', label: 'Urgent', slug: 'urgent', ticketCount: 0 }
];

/** Renders the page and lets its load finish. */
async function renderPage() {
    await act(async () => {
        render(<AdminTagsPage />);
    });
}

describe('AdminTagsPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
    });

    it('requests the tags and shows each in a table row', async () => {
        mockAxios.mockResolvedValueOnce({ data: { data: tags } });

        await renderPage();

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/tag`,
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
        expect(screen.getByRole('link', { name: 'Needs parts' }).getAttribute('href')).toBe('/admin/tags/tag-1');
    });

    it('links to the create form, even before the tags arrive', () => {
        mockAxios.mockReturnValueOnce(new Promise(() => undefined));

        render(<AdminTagsPage />);

        expect(screen.getByRole('link', { name: 'Create Tag' }).getAttribute('href')).toBe('/admin/tags/create');
    });

    it('says it is loading until the answer arrives', () => {
        mockAxios.mockReturnValueOnce(new Promise(() => undefined));

        render(<AdminTagsPage />);

        expect(screen.getByText('Loading tags...')).toBeTruthy();
    });

    it('says when there are no tags', async () => {
        mockAxios.mockResolvedValueOnce({ data: { data: [] } });

        await renderPage();

        expect(screen.getByText('There are no tags yet.')).toBeTruthy();
        expect(screen.queryByRole('grid')).toBeNull();
    });

    it('shows an error, and no empty message, when the load fails', async () => {
        const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Forbidden resource' } } });

        await renderPage();

        expect(screen.getByText('Forbidden resource')).toBeTruthy();
        expect(screen.queryByText('There are no tags yet.')).toBeNull();
        log.mockRestore();
    });
});
