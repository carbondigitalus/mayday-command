// NPM Modules
import { act, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTeamsPage from '../../../../../src/pages/admin/teams';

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
const teams = [
    {
        code: 'buildings',
        id: 'team-1',
        isActive: true,
        memberCount: 3,
        name: 'Buildings',
        updatedOn: '2026-12-03T12:00:00.000Z'
    },
    { code: 'it-support', id: 'team-2', isActive: false, memberCount: 0, name: 'IT Support' }
];

/** Renders the page and lets its load finish. */
async function renderPage() {
    await act(async () => {
        render(<AdminTeamsPage />);
    });
}

/** The text of each body row's cells. */
function rows() {
    return screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => Array.from(row.children).map((cell) => cell.textContent));
}

describe('AdminTeamsPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
    });

    it('requests the teams and shows each in a table row', async () => {
        mockAxios.mockResolvedValueOnce({ data: { data: teams } });

        await renderPage();

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/team`,
            withCredentials: true
        });
        expect(screen.getAllByRole('columnheader').map((column) => column.textContent)).toEqual([
            'Name',
            'Code',
            'Members',
            'Status',
            'Last updated'
        ]);
        expect(rows()).toEqual([
            ['Buildings', 'buildings', '3', 'Active', '12/3/2026'],
            ['IT Support', 'it-support', '0', 'Inactive', '']
        ]);
        expect(screen.getByRole('link', { name: 'Buildings' }).getAttribute('href')).toBe('/admin/teams/team-1');
    });

    it('links to the create form, even before the teams arrive', () => {
        mockAxios.mockReturnValueOnce(new Promise(() => undefined));

        render(<AdminTeamsPage />);

        expect(screen.getByRole('link', { name: 'Create Team' }).getAttribute('href')).toBe('/admin/teams/create');
    });

    it('says it is loading until the answer arrives', () => {
        mockAxios.mockReturnValueOnce(new Promise(() => undefined));

        render(<AdminTeamsPage />);

        expect(screen.getByText('Loading teams...')).toBeTruthy();
    });

    it('says when there are no teams', async () => {
        mockAxios.mockResolvedValueOnce({ data: { data: [] } });

        await renderPage();

        expect(screen.getByText('There are no teams yet.')).toBeTruthy();
        expect(screen.queryByRole('grid')).toBeNull();
    });

    it.each([
        [{ response: { data: { message: 'Forbidden resource' } } }, 'Forbidden resource'],
        [{}, 'Unable to load teams.']
    ])('shows an error, and no empty message, when the load fails', async (error, message) => {
        const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockRejectedValueOnce(error);

        await renderPage();

        expect(screen.getByText(message)).toBeTruthy();
        expect(screen.queryByText('There are no teams yet.')).toBeNull();
        expect(log).toHaveBeenCalledWith('Error Received:\n', error);
        log.mockRestore();
    });
});
