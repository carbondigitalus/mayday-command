// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import PasswordResetPage, { getServerSideProps } from '../../../../src/pages/password/reset';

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

jest.mock('../../../../src/components/molecules/forms/password/reset.molecule', () => {
    return function MockPasswordResetForm(props: {
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
        token: string;
    }) {
        return (
            <div data-testid='password-reset-form'>
                <span data-testid='token'>{props.token}</span>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
            </div>
        );
    };
});

describe('getServerSideProps', () => {
    it('returns the token from the query string', async () => {
        const result = await getServerSideProps({ query: { token: 'abc123' } });

        expect(result).toEqual({ props: { token: 'abc123' } });
    });

    it('returns an empty token when the query string has none', async () => {
        const result = await getServerSideProps({ query: {} });

        expect(result).toEqual({ props: { token: '' } });
    });

    it('returns an empty token when the token is repeated', async () => {
        const result = await getServerSideProps({ query: { token: ['abc123', 'def456'] } });

        expect(result).toEqual({ props: { token: '' } });
    });
});

describe('PasswordResetPage', () => {
    const defaultProps = { token: 'abc123' };

    describe('render', () => {
        it('renders the public template', () => {
            render(<PasswordResetPage {...defaultProps} />);

            expect(screen.getByTestId('public-template')).toBeTruthy();
        });

        it('renders the Password Reset heading', () => {
            render(<PasswordResetPage {...defaultProps} />);

            expect(screen.getByText('Password Reset')).toBeTruthy();
            expect(screen.getByText('Recalibrating...')).toBeTruthy();
        });

        it('renders the password reset form with the token', () => {
            render(<PasswordResetPage {...defaultProps} />);

            expect(screen.getByTestId('password-reset-form')).toBeTruthy();
            expect(screen.getByTestId('token').textContent).toBe('abc123');
        });

        it('does not render the spinner by default', () => {
            render(<PasswordResetPage {...defaultProps} />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the form is submitted', async () => {
            render(<PasswordResetPage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<PasswordResetPage {...defaultProps} />);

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
