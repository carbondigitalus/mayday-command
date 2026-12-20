// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TicketTeamPage from '../../../../src/pages/ticket/team';

jest.mock('../../../../src/components/templates', () => ({
    PortalTemplate: ({ children, pageTitle }: { children?: React.ReactNode; pageTitle?: string }) => (
        <div data-title={pageTitle} data-testid='template'>
            {children}
        </div>
    )
}));

jest.mock('../../../../src/components/organisms/ticket.list', () => ({
    __esModule: true,
    default: ({ view }: { view?: string }) => <p>ticket list: {view}</p>
}));

describe('TicketTeamPage', () => {
    it('shows the team view of the ticket list in the portal, titled Team Tickets', () => {
        render(<TicketTeamPage />);

        expect(screen.getByText('ticket list: team')).toBeTruthy();
        expect(screen.getByTestId('template').getAttribute('data-title')).toBe('Team Tickets');
    });
});
