// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTicketTagCreatePage from '../../../../../src/pages/admin/ticket-tags/create';

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../../src/components/molecules/forms/ticket-tag/create.molecule', () => ({
    __esModule: true,
    default: () => <p>ticket tag form</p>
}));

describe('AdminTicketTagCreatePage', () => {
    it('shows the create ticket tag form under its heading', () => {
        render(<AdminTicketTagCreatePage />);

        expect(screen.getByRole('heading', { name: 'Create Ticket Tag' })).toBeTruthy();
        expect(screen.getByText('ticket tag form')).toBeTruthy();
    });
});
