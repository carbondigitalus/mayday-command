// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTeamPage from '../../../../../src/pages/admin/teams/[id]';

/** Stands in for `axios`, which the page calls as a function with a config object. */
const mockAxios = jest.fn();

/** The query of the router the page is given. A test changes it to act as Next filling in the ID. */
let mockQuery: { id?: string } = {};

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    withRouter: (Component: React.ComponentType<{ router: { query: { id?: string } } }>) =>
        function MockWithRouter() {
            return <Component router={{ query: mockQuery }} />;
        }
}));

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../../src/components/molecules/forms/team/details.molecule', () => ({
    __esModule: true,
    default: ({ onSaved }: { onSaved: (team: { name: string }) => void }) => (
        <button onClick={() => onSaved({ name: 'Facilities' })}>save</button>
    )
}));

jest.mock('../../../../../src/components/molecules/forms/team/members.molecule', () => ({
    __esModule: true,
    default: ({ memberList, teamID }: { memberList: { id: string }[]; teamID: string }) => (
        <p>
            members of {teamID}: {memberList.length}
        </p>
    )
}));

/** Shows every panel; the tabs' own behaviour is covered by `URLTabs`' tests. */
jest.mock('../../../../../src/components/molecules/url-tabs.molecule', () => ({
    __esModule: true,
    default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('@heroui/react', () => ({
    Alert: ({ description }: { description?: string }) => <div role='alert'>{description}</div>,
    Tab: ({ children, title }: { children?: React.ReactNode; title?: string }) => (
        <section aria-label={title}>{children}</section>
    )
}));

const answer = { data: { data: { code: 'buildings', id: 'team-1', isActive: true, name: 'Buildings' } } };

/** Renders the page for team-1 and lets its load finish. */
async function renderPage() {
    mockQuery = { id: 'team-1' };

    await act(async () => {
        render(<AdminTeamPage />);
    });
}

describe('AdminTeamPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
        mockQuery = {};
    });

    it('loads the team, and shows its new name once saved', async () => {
        mockAxios.mockResolvedValueOnce(answer);

        await renderPage();

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/team/team-1`,
            withCredentials: true
        });
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Buildings');
        expect(screen.getByRole('region', { name: 'Details' }).textContent).toBe('save');
        expect(screen.getByRole('region', { name: 'Members' }).textContent).toBe('members of team-1: 0');

        fireEvent.click(screen.getByRole('button', { name: 'save' }));

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Facilities');
    });

    it('waits for the ID, then loads once Next fills it in', async () => {
        mockAxios.mockResolvedValueOnce(answer);
        const { rerender } = render(<AdminTeamPage />);

        expect(mockAxios).not.toHaveBeenCalled();
        expect(screen.getByText('Loading team...')).toBeTruthy();

        mockQuery = { id: 'team-1' };
        await act(async () => {
            rerender(<AdminTeamPage />);
        });

        expect(mockAxios).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Buildings');
    });

    it('shows an error when the load fails', async () => {
        const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Team not found.' } } });

        await renderPage();

        expect(screen.getByText('Team not found.')).toBeTruthy();
        expect(screen.queryByText('Loading team...')).toBeNull();
        log.mockRestore();
    });
});
