// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TicketDepartmentPage from '../../../../src/pages/ticket/department';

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

describe('TicketDepartmentPage', () => {
    it('shows the department view of the ticket list in the portal, titled Department Tickets', () => {
        render(<TicketDepartmentPage />);

        expect(screen.getByText('ticket list: department')).toBeTruthy();
        expect(screen.getByTestId('template').getAttribute('data-title')).toBe('Department Tickets');
    });
});
