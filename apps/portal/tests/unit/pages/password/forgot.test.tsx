// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import PasswordForgotPage from '../../../../src/pages/password/forgot';

jest.mock('next-seo', () => ({
    NextSeo: () => null
}));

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

jest.mock('../../../../src/components/molecules/forms/password/forgot.molecule', () => {
    return function MockPasswordForgotForm(props: { onFormSubmit: () => void; onFormResponseReceived: () => void }) {
        return (
            <div data-testid='password-forgot-form'>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
            </div>
        );
    };
});

describe('PasswordForgotPage', () => {
    describe('render', () => {
        it('renders the public template', () => {
            render(<PasswordForgotPage />);

            expect(screen.getByTestId('public-template')).toBeTruthy();
        });

        it('renders the Forgot Password heading', () => {
            render(<PasswordForgotPage />);

            expect(screen.getByText('Forgot Password')).toBeTruthy();
            expect(screen.getByText('Reestablishing Contact...')).toBeTruthy();
        });

        it('renders the password forgot form', () => {
            render(<PasswordForgotPage />);

            expect(screen.getByTestId('password-forgot-form')).toBeTruthy();
        });

        it('does not render the spinner by default', () => {
            render(<PasswordForgotPage />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the form is submitted', async () => {
            render(<PasswordForgotPage />);

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<PasswordForgotPage />);

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('Response Received'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
