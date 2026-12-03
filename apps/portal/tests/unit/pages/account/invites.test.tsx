// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AccountInvitesPage from '../../../../src/pages/account/invites';

jest.mock('../../../../src/components/molecules/forms', () => ({
    AccountInvitesForm: () => <div data-testid='form' />
}));

jest.mock('../../../../src/components/templates', () => ({
    AccountTemplate: (props: { activeTab: string; children: React.ReactNode; heading: string }) => (
        <div data-testid='account-template' data-active-tab={props.activeTab} data-heading={props.heading}>
            {props.children}
        </div>
    )
}));

describe('AccountInvitesPage', () => {
    it('renders its form in the account wrapper, on its own tab', () => {
        render(<AccountInvitesPage />);

        const template = screen.getByTestId('account-template');

        expect(template.getAttribute('data-active-tab')).toBe('invites');
        expect(template.getAttribute('data-heading')).toBe('Invites');
        expect(screen.getByTestId('form')).toBeTruthy();
    });
});
