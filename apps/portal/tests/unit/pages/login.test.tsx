// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import HomePage from '../../../src/pages/login';

jest.mock('axios');
jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: jest.fn() }
}));
const mockedAxios = axios as unknown as jest.Mock;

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

const mockChallenge = {
    destination: 'j***@carbondigital.us',
    method: 'email',
    mfaRequired: true,
    mfaToken: 'mfa-token',
    resendAvailableAt: '2026-10-11T12:01:00.000Z'
};

jest.mock('../../../src/components/molecules/forms/login.molecule', () => {
    return function MockLoginForm(props: {
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
        onLoginSuccess: () => void;
        onMFARequired: (challenge: unknown) => void;
    }) {
        return (
            <div data-testid='login-form'>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
                <button onClick={() => props.onLoginSuccess()}>Login Success</button>
                <button onClick={() => props.onMFARequired(mockChallenge)}>MFA Required</button>
            </div>
        );
    };
});

jest.mock('../../../src/components/molecules/forms/mfa.molecule', () => {
    return function MockMFAForm(props: {
        challenge: { destination: string; mfaToken: string };
        onBack: () => void;
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
        onLoginSuccess: () => void;
    }) {
        return (
            <div data-testid='mfa-form'>
                <span data-testid='mfa-destination'>{props.challenge.destination}</span>
                <span data-testid='mfa-token'>{props.challenge.mfaToken}</span>
                <button onClick={props.onBack}>Back</button>
                <button onClick={props.onFormSubmit}>MFA Submit</button>
                <button onClick={props.onFormResponseReceived}>MFA Response Received</button>
                <button onClick={() => props.onLoginSuccess()}>MFA Login Success</button>
            </div>
        );
    };
});

describe('HomePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();

        window.history.pushState({}, '', '/');
        process.env.NEXT_PUBLIC_API_URL = 'https://api.veterandb.com';

        mockedAxios.mockResolvedValue({ statusText: 'OK' });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('render', () => {
        it('renders the public template', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            expect(screen.getByTestId('public-template')).toBeTruthy();
        });

        it('renders the Login heading', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            expect(screen.getByText('Login')).toBeTruthy();
            expect(screen.getByText('Patching You Through...')).toBeTruthy();
        });

        it('renders the login form', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            expect(screen.getByTestId('login-form')).toBeTruthy();
        });

        it('does not render the spinner by default', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the form is submitted', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            await act(async () => {
                render(<HomePage />);
            });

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

    describe('handleLoginSuccess', () => {
        it('keeps the spinner up through login success until the redirect', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('Login Success'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });

        it('sends the user to the portal home page', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Login Success'));
            });

            expect(Router.push).toHaveBeenCalledWith('/');
        });

        it('completes a pending invitation acceptance when an invitationToken is present', async () => {
            window.history.pushState({}, '', '/?invitationToken=abc123');

            await act(async () => {
                render(<HomePage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Login Success'));
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: 'https://api.veterandb.com/invitation/accept',
                    data: { invitationToken: 'abc123' },
                    withCredentials: true
                })
            );
            expect(Router.push).toHaveBeenCalledWith('/');
        });

        it('does not call invitation accept when no invitationToken is present', async () => {
            await act(async () => {
                render(<HomePage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Login Success'));
            });

            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('still redirects when the invitation accept call fails', async () => {
            window.history.pushState({}, '', '/?invitationToken=abc123');
            mockedAxios.mockRejectedValue(new Error('Invitation no longer valid.'));
            const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

            await act(async () => {
                render(<HomePage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Login Success'));
            });

            consoleLogSpy.mockRestore();

            expect(Router.push).toHaveBeenCalledWith('/');
        });
    });

    describe('second-factor step', () => {
        const showChallenge = async () => {
            await act(async () => {
                render(<HomePage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByText('MFA Required'));
            });
        };

        it('swaps the login form for the code form when a challenge comes back', async () => {
            await showChallenge();

            expect(screen.queryByTestId('login-form')).toBeNull();
            expect(screen.getByTestId('mfa-form')).toBeTruthy();
            expect(screen.getByText("Verify It's You")).toBeTruthy();
            expect(screen.getByTestId('mfa-destination').textContent).toBe('j***@carbondigital.us');
            expect(screen.getByTestId('mfa-token').textContent).toBe('mfa-token');
        });

        it('goes back to the password form and drops the spinner', async () => {
            await showChallenge();

            await act(async () => {
                fireEvent.click(screen.getByText('MFA Submit'));
            });
            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('Back'));
            });

            expect(screen.queryByTestId('mfa-form')).toBeNull();
            expect(screen.getByTestId('login-form')).toBeTruthy();
            expect(screen.getByText('Login')).toBeTruthy();
            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('shows and hides the spinner for the code form like it does for the login form', async () => {
            await showChallenge();

            await act(async () => {
                fireEvent.click(screen.getByText('MFA Submit'));
            });
            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('MFA Response Received'));
            });
            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('redirects to the portal once the code is accepted, exactly as after a plain login', async () => {
            await showChallenge();

            await act(async () => {
                fireEvent.click(screen.getByText('MFA Login Success'));
            });

            expect(Router.push).toHaveBeenCalledWith('/');
        });

        it('keeps the invitation token through the code step', async () => {
            window.history.pushState({}, '', '/?invitationToken=inv-123');
            await showChallenge();

            await act(async () => {
                fireEvent.click(screen.getByText('MFA Login Success'));
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: 'https://api.veterandb.com/invitation/accept',
                    data: { invitationToken: 'inv-123' },
                    withCredentials: true
                })
            );
            expect(Router.push).toHaveBeenCalledWith('/');
        });
    });
});
