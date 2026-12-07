// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TicketMinePage from '../../../../src/pages/ticket/mine';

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

describe('TicketMinePage', () => {
    it('shows the mine view of the ticket list in the portal, titled My Tickets', () => {
        render(<TicketMinePage />);

        expect(screen.getByText('ticket list: mine')).toBeTruthy();
        expect(screen.getByTestId('template').getAttribute('data-title')).toBe('My Tickets');
    });
});
