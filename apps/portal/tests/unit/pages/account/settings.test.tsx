// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AccountSettingsPage from '../../../../src/pages/account/settings';

jest.mock('../../../../src/components/molecules/forms', () => ({
    AccountSettingsForm: () => <div data-testid='form' />
}));

jest.mock('../../../../src/components/templates', () => ({
    AccountTemplate: (props: { activeTab: string; children: React.ReactNode; heading: string }) => (
        <div data-testid='account-template' data-active-tab={props.activeTab} data-heading={props.heading}>
            {props.children}
        </div>
    )
}));

describe('AccountSettingsPage', () => {
    it('renders its form in the account wrapper, on its own tab', () => {
        render(<AccountSettingsPage />);

        const template = screen.getByTestId('account-template');

        expect(template.getAttribute('data-active-tab')).toBe('settings');
        expect(template.getAttribute('data-heading')).toBe('Settings');
        expect(screen.getByTestId('form')).toBeTruthy();
    });
});
