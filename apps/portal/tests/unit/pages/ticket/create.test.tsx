// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TicketCreatePage from '../../../../src/pages/ticket/create';

jest.mock('../../../../src/components/templates', () => ({
    PortalTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../src/components/molecules/forms/ticket/create.molecule', () => ({
    __esModule: true,
    default: () => <p>create form</p>
}));

describe('TicketCreatePage', () => {
    it('shows the create form under a heading', () => {
        render(<TicketCreatePage />);

        expect(screen.getByRole('heading', { name: 'Create Ticket' })).toBeTruthy();
        expect(screen.getByText('create form')).toBeTruthy();
    });
});
