// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import RegisterPage from '../../../src/pages/register';

jest.mock('next-seo', () => ({
    NextSeo: () => null
}));

jest.mock('../../../src/components/atoms/spinner.atom', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('../../../src/components/templates/public.template', () => {
    return function MockPublicTemplate(props: { children: React.ReactNode }) {
        return <div data-testid='public-template'>{props.children}</div>;
    };
});

jest.mock('../../../src/components/molecules/forms/register.molecule', () => {
    return function MockRegisterForm(props: {
        invitationToken?: string;
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
        prefillEmail?: string;
    }) {
        return (
            <div data-testid='register-form'>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
                <span data-testid='invitation-token'>{props.invitationToken}</span>
                <span data-testid='prefill-email'>{props.prefillEmail}</span>
            </div>
        );
    };
});

describe('RegisterPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        window.history.pushState({}, '', '/register');
    });

    describe('render', () => {
        it('renders the public template', () => {
            render(<RegisterPage />);

            expect(screen.getByTestId('public-template')).toBeTruthy();
        });

        it('renders the Register heading', () => {
            render(<RegisterPage />);

            expect(screen.getByText('Register')).toBeTruthy();
            expect(screen.getByText('Join The Channel...')).toBeTruthy();
        });

        it('renders the register form', () => {
            render(<RegisterPage />);

            expect(screen.getByTestId('register-form')).toBeTruthy();
        });

        it('does not render the spinner by default', () => {
            render(<RegisterPage />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('passes no invitation token or email by default', () => {
            render(<RegisterPage />);

            expect(screen.getByTestId('invitation-token').textContent).toBe('');
            expect(screen.getByTestId('prefill-email').textContent).toBe('');
        });

        it('passes the invitation token and email from the URL through to the form', () => {
            window.history.pushState({}, '', '/register?invitationToken=abc123&email=jane%40example.test');

            render(<RegisterPage />);

            expect(screen.getByTestId('invitation-token').textContent).toBe('abc123');
            expect(screen.getByTestId('prefill-email').textContent).toBe('jane@example.test');
        });

        it('passes the invitation token with no email when the URL has none', () => {
            window.history.pushState({}, '', '/register?invitationToken=abc123');

            render(<RegisterPage />);

            expect(screen.getByTestId('invitation-token').textContent).toBe('abc123');
            expect(screen.getByTestId('prefill-email').textContent).toBe('');
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the form is submitted', async () => {
            render(<RegisterPage />);

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<RegisterPage />);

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
