// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TicketPage from '../../../../src/pages/ticket/[id]';

/** The query of the router the page is given. A test changes it to act as Next filling in the ID. */
let mockQuery: { id?: string } = {};

jest.mock('next/router', () => ({
    withRouter: (Component: React.ComponentType<{ router: { query: { id?: string } } }>) =>
        function MockWithRouter() {
            return <Component router={{ query: mockQuery }} />;
        }
}));

jest.mock('../../../../src/components/templates', () => ({
    PortalTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../src/components/organisms/ticket.view', () => ({
    __esModule: true,
    default: ({ ticketID }: { ticketID: string }) => <p>view for [{ticketID}]</p>
}));

describe('TicketPage', () => {
    it('gives the view the ID in the address', () => {
        mockQuery = { id: 'ticket-1' };
        render(<TicketPage />);

        expect(screen.getByText('view for [ticket-1]')).toBeTruthy();
    });

    it('gives the view an empty ID until the router knows it', () => {
        mockQuery = {};
        render(<TicketPage />);

        expect(screen.getByText('view for []')).toBeTruthy();
    });
});
