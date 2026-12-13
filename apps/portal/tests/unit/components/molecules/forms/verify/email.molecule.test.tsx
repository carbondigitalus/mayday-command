// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import EmailVerifyForm from '../../../../../../src/components/molecules/forms/verify/email.molecule';

jest.mock('axios');
jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: jest.fn() }
}));
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isDisabled, onPress, type }: any) => (
        <button disabled={isDisabled} onClick={onPress} type={type}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='email-verify-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, placeholder, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input aria-label={label} id={name} name={name} placeholder={placeholder} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const defaultProps = {
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit,
    token: 'verify-token'
};

const submitCode = async (code: string) => {
    fireEvent.change(screen.getByLabelText('6-Digit Code'), { target: { value: code } });
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'email-verify-form' }));
    });
};

const clickResend = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Resend Code/ }));
    });
};

describe('EmailVerifyForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('render', () => {
        it('renders the code field, verify button, and an enabled resend button', () => {
            render(<EmailVerifyForm {...defaultProps} />);

            expect(screen.getByLabelText('6-Digit Code')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Verify' })).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });

        it('does not render any alert by default', () => {
            render(<EmailVerifyForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('submit', () => {
        it('rejects a malformed code without calling the API', async () => {
            render(<EmailVerifyForm {...defaultProps} />);

            await submitCode('12ab');

            expect(screen.getByText('Please enter the 6-digit code.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('posts the code and token to the confirm endpoint', async () => {
            mockedAxios.mockResolvedValue({} as any);
            render(<EmailVerifyForm {...defaultProps} />);

            await submitCode('123456');

            expect(mockOnFormSubmit).toHaveBeenCalled();
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: expect.stringContaining('/verification/email/confirm'),
                data: { emailVerificationToken: 'verify-token', oneTimePasscode: '123456' }
            });
        });

        it('shows the success alert and redirects to Login after verifying', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<EmailVerifyForm {...defaultProps} />);
            await submitCode('123456');

            expect(screen.getByText('Email Verified')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
            expect(Router.push).not.toHaveBeenCalled();

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            expect(Router.push).toHaveBeenCalledWith('/login');
        });

        it('carries the invitation token through to Login', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<EmailVerifyForm {...defaultProps} invitationToken='abc 123' />);
            await submitCode('123456');

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            expect(Router.push).toHaveBeenCalledWith('/login?invitationToken=abc%20123');
        });

        it('goes to postVerifyURL instead of Login when the page gives one', async () => {
            mockedAxios.mockResolvedValue({});

            render(<EmailVerifyForm {...defaultProps} invitationToken='abc 123' postVerifyURL='/' />);
            await submitCode('123456');

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            expect(Router.push).toHaveBeenCalledWith('/');
        });

        it('shows the API error message when the code is rejected', async () => {
            mockedAxios.mockRejectedValue({ response: { data: { message: 'Incorrect code. 4 attempts remaining.' } } });
            render(<EmailVerifyForm {...defaultProps} />);

            await submitCode('123456');

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Incorrect code. 4 attempts remaining.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('falls back to the error message on a network failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));
            render(<EmailVerifyForm {...defaultProps} />);

            await submitCode('123456');

            expect(screen.getByText('Network Error')).toBeTruthy();
        });
    });

    describe('resend', () => {
        it('requests a new code, swaps in the fresh token, and starts the cooldown', async () => {
            mockedAxios.mockResolvedValueOnce({
                data: {
                    data: {
                        emailVerificationToken: 'fresh-token',
                        resendAvailableAt: new Date(Date.now() + 60000).toISOString()
                    }
                }
            } as any);
            render(<EmailVerifyForm {...defaultProps} />);

            await clickResend();

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: expect.stringContaining('/verification/email/resend'),
                data: { emailVerificationToken: 'verify-token' }
            });
            expect(screen.getByText('Code Sent')).toBeTruthy();
            expect(screen.getByRole('button', { name: /Resend Code \(\d+s\)/ }).hasAttribute('disabled')).toBe(true);

            mockedAxios.mockResolvedValueOnce({} as any);
            await submitCode('123456');

            expect(mockedAxios).toHaveBeenLastCalledWith(
                expect.objectContaining({ data: { emailVerificationToken: 'fresh-token', oneTimePasscode: '123456' } })
            );
        });

        it('counts the cooldown down and re-enables the button', async () => {
            mockedAxios.mockResolvedValueOnce({
                data: {
                    data: {
                        emailVerificationToken: 'fresh-token',
                        resendAvailableAt: new Date(Date.now() + 3000).toISOString()
                    }
                }
            } as any);
            render(<EmailVerifyForm {...defaultProps} />);

            await clickResend();
            expect(screen.getByRole('button', { name: /Resend Code \(3s\)/ })).toBeTruthy();

            act(() => {
                jest.advanceTimersByTime(4000);
            });

            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });

        it('defaults the cooldown to 60 seconds when the response omits it', async () => {
            mockedAxios.mockResolvedValueOnce({} as any);
            render(<EmailVerifyForm {...defaultProps} />);

            await clickResend();

            expect(screen.getByRole('button', { name: /Resend Code \(60s\)/ })).toBeTruthy();
        });

        it('resumes the server countdown when the cooldown is still running (429)', async () => {
            mockedAxios.mockRejectedValueOnce({
                response: {
                    data: { message: 'Please wait 42 seconds before requesting another code.', retryAfterSeconds: 42 }
                }
            });
            render(<EmailVerifyForm {...defaultProps} />);

            await clickResend();

            expect(screen.getByText('Please wait 42 seconds before requesting another code.')).toBeTruthy();
            expect(screen.getByRole('button', { name: /Resend Code \(42s\)/ })).toBeTruthy();
        });

        it('shows the error without a countdown on other failures', async () => {
            mockedAxios.mockRejectedValueOnce(new Error('Network Error'));
            render(<EmailVerifyForm {...defaultProps} />);

            await clickResend();

            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });
    });

    it('stops the countdown timer on unmount', () => {
        const clearSpy = jest.spyOn(global, 'clearInterval');
        const { unmount } = render(<EmailVerifyForm {...defaultProps} />);

        unmount();

        expect(clearSpy).toHaveBeenCalled();
        clearSpy.mockRestore();
    });
});
