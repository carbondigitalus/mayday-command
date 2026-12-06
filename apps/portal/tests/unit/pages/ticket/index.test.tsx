// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TicketArchivePage from '../../../../src/pages/ticket';

jest.mock('../../../../src/components/templates', () => ({
    PortalTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../src/components/organisms/ticket.list', () => ({
    __esModule: true,
    default: () => <p>ticket list</p>
}));

describe('TicketArchivePage', () => {
    it('shows the ticket list in the portal', () => {
        render(<TicketArchivePage />);

        expect(screen.getByText('ticket list')).toBeTruthy();
    });
});
