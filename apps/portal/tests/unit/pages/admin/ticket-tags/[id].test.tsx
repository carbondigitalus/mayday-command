// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTicketTagPage from '../../../../../src/pages/admin/ticket-tags/[id]';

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

jest.mock('../../../../../src/components/molecules/forms/ticket-tag/details.molecule', () => ({
    __esModule: true,
    default: ({ onSaved }: { onSaved: (ticketTag: { label: string }) => void }) => (
        <button onClick={() => onSaved({ label: 'Parts' })}>save</button>
    )
}));

const answer = { data: { data: { id: 'ticket-tag-1', label: 'Needs parts', slug: 'needs-parts' } } };

/** Renders the page for ticket-tag-1 and lets its load finish. */
async function renderPage() {
    mockQuery = { id: 'ticket-tag-1' };

    await act(async () => {
        render(<AdminTicketTagPage />);
    });
}

describe('AdminTicketTagPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
        mockQuery = {};
    });

    it('loads the ticket tag, and shows its new label once saved', async () => {
        mockAxios.mockResolvedValueOnce(answer);

        await renderPage();

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket-tag/ticket-tag-1`,
            withCredentials: true
        });
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Needs parts');

        fireEvent.click(screen.getByRole('button', { name: 'save' }));

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Parts');
    });

    it('waits for the ID, then loads once Next fills it in', async () => {
        mockAxios.mockResolvedValueOnce(answer);
        const { rerender } = render(<AdminTicketTagPage />);

        expect(mockAxios).not.toHaveBeenCalled();
        expect(screen.getByText('Loading ticket tag...')).toBeTruthy();

        mockQuery = { id: 'ticket-tag-1' };
        await act(async () => {
            rerender(<AdminTicketTagPage />);
        });

        expect(mockAxios).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Needs parts');
    });

    it('shows an error when the load fails', async () => {
        const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Ticket tag not found.' } } });

        await renderPage();

        expect(screen.getByText('Ticket tag not found.')).toBeTruthy();
        expect(screen.queryByText('Loading ticket tag...')).toBeNull();
        log.mockRestore();
    });
});
