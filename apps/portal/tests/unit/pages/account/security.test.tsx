// NPM Modules
import { fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AccountSecurityPage from '../../../../src/pages/account/security';

jest.mock('../../../../src/components/atoms/spinner.atom', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('../../../../src/components/molecules/forms', () => ({
    AccountSecurityForm: (props: { onFormResponseReceived: () => void; onFormSubmit: () => void }) => (
        <div data-testid='form'>
            <button onClick={props.onFormSubmit}>Submit</button>
            <button onClick={props.onFormResponseReceived}>Response Received</button>
        </div>
    )
}));

jest.mock('../../../../src/components/templates', () => ({
    AccountTemplate: (props: { activeTab: string; children: React.ReactNode; heading: string }) => (
        <div data-testid='account-template' data-active-tab={props.activeTab} data-heading={props.heading}>
            {props.children}
        </div>
    )
}));

describe('AccountSecurityPage', () => {
    it('renders its form in the account wrapper, on its own tab', () => {
        render(<AccountSecurityPage />);

        const template = screen.getByTestId('account-template');

        expect(template.getAttribute('data-active-tab')).toBe('security');
        expect(template.getAttribute('data-heading')).toBe('Security');
        expect(screen.getByTestId('form')).toBeTruthy();
    });

    it('shows the spinner while the form submits and hides it on response', () => {
        render(<AccountSecurityPage />);

        expect(screen.queryByTestId('spinner')).toBeNull();

        fireEvent.click(screen.getByText('Submit'));
        expect(screen.getByTestId('spinner')).toBeTruthy();

        fireEvent.click(screen.getByText('Response Received'));
        expect(screen.queryByTestId('spinner')).toBeNull();
    });
});
