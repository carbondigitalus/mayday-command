// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AccountNotificationsPage from '../../../../src/pages/account/notifications';

jest.mock('../../../../src/components/templates', () => ({
    AccountTemplate: (props: { activeTab: string; children: React.ReactNode; heading: string }) => (
        <div data-testid='account-template' data-active-tab={props.activeTab} data-heading={props.heading}>
            {props.children}
        </div>
    )
}));

describe('AccountNotificationsPage', () => {
    it('shows the coming soon notice in the account wrapper, on its own tab', () => {
        render(<AccountNotificationsPage />);

        const template = screen.getByTestId('account-template');

        expect(template.getAttribute('data-active-tab')).toBe('notifications');
        expect(template.getAttribute('data-heading')).toBe('Notifications: Coming Soon');
        expect(screen.getByText(/email and phone notifications/)).toBeTruthy();
    });
});
