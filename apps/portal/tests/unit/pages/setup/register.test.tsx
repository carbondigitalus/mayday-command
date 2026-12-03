// NPM Modules
import { fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import SetupRegisterPage from '../../../../src/pages/setup/register';

jest.mock('../../../../src/components/atoms/spinner.atom', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('../../../../src/components/templates/public.template', () => {
    return function MockPublicTemplate(props: { children: React.ReactNode }) {
        return <div data-testid='public-template'>{props.children}</div>;
    };
});

jest.mock('../../../../src/components/molecules/forms/setup/register.molecule', () => {
    return function MockSetupRegisterForm(props: { onFormResponseReceived: () => void; onFormSubmit: () => void }) {
        return (
            <div data-testid='setup-register-form'>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
            </div>
        );
    };
});

describe('SetupRegisterPage', () => {
    it('renders the heading, tagline and setup form in the public template', () => {
        render(<SetupRegisterPage />);

        expect(screen.getByTestId('public-template')).toBeTruthy();
        expect(screen.getByText('Setup')).toBeTruthy();
        expect(screen.getByText('Establishing Command...')).toBeTruthy();
        expect(screen.getByTestId('setup-register-form')).toBeTruthy();
    });

    it('shows the spinner while the form submits and hides it on response', () => {
        render(<SetupRegisterPage />);

        expect(screen.queryByTestId('spinner')).toBeNull();

        fireEvent.click(screen.getByText('Submit'));
        expect(screen.getByTestId('spinner')).toBeTruthy();

        fireEvent.click(screen.getByText('Response Received'));
        expect(screen.queryByTestId('spinner')).toBeNull();
    });
});
