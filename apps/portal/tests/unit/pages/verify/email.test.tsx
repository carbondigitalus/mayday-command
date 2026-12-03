// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import EmailVerifyPage, { getServerSideProps } from '../../../../src/pages/verify/email';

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

jest.mock('../../../../src/components/molecules/forms/verify/email.molecule', () => {
    return function MockEmailVerifyForm(props: {
        invitationToken?: string;
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
        token: string;
    }) {
        return (
            <div data-testid='email-verify-form'>
                <span data-testid='token'>{props.token}</span>
                <span data-testid='invitation-token'>{props.invitationToken}</span>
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

describe('EmailVerifyPage', () => {
    const defaultProps = { token: 'abc123' };

    afterEach(() => {
        window.history.pushState({}, '', '/');
    });

    it('renders the heading and the form with the token', () => {
        render(<EmailVerifyPage {...defaultProps} />);

        expect(screen.getByTestId('public-template')).toBeTruthy();
        expect(screen.getByText('Verify Your Email')).toBeTruthy();
        expect(screen.getByTestId('token').textContent).toBe('abc123');
    });

    it('reads the invitation token from the URL', async () => {
        window.history.pushState({}, '', '/verify/email?token=abc123&invitationToken=inv-1');

        await act(async () => {
            render(<EmailVerifyPage {...defaultProps} />);
        });

        expect(screen.getByTestId('invitation-token').textContent).toBe('inv-1');
    });

    it('leaves the invitation token empty when the URL has none', () => {
        render(<EmailVerifyPage {...defaultProps} />);

        expect(screen.getByTestId('invitation-token').textContent).toBe('');
    });

    it('shows the spinner while the form submits and hides it on response', () => {
        render(<EmailVerifyPage {...defaultProps} />);

        fireEvent.click(screen.getByText('Submit'));
        expect(screen.getByTestId('spinner')).toBeTruthy();

        fireEvent.click(screen.getByText('Response Received'));
        expect(screen.queryByTestId('spinner')).toBeNull();
    });
});
