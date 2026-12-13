// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import MFAForm from '../../../../../src/components/molecules/forms/mfa.molecule';

jest.mock('axios');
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
        <form aria-label='mfa-form' onSubmit={onSubmit}>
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

const mockOnBack = jest.fn();
const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();
const mockOnLoginSuccess = jest.fn();

const buildChallenge = (resendInMS = 60000): any => ({
    destination: 'j***@carbondigital.us',
    method: 'email',
    mfaRequired: true,
    mfaToken: 'mfa-token',
    resendAvailableAt: new Date(Date.now() + resendInMS).toISOString()
});

const buildProps = (challenge = buildChallenge()) => ({
    challenge,
    onBack: mockOnBack,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit,
    onLoginSuccess: mockOnLoginSuccess
});

const submitCode = async (code: string) => {
    fireEvent.change(screen.getByLabelText('6-Digit Code'), { target: { value: code } });
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'mfa-form' }));
    });
};

const clickResend = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Resend Code/ }));
    });
};

describe('MFAForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        process.env.NEXT_PUBLIC_API_URL = 'https://api.veterandb.com';
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('render', () => {
        it('says where the code was sent', () => {
            render(<MFAForm {...buildProps()} />);

            expect(screen.getByText('Enter the 6-digit code we emailed to j***@carbondigital.us.')).toBeTruthy();
        });

        it('renders the code field and the verify, resend and back buttons', () => {
            render(<MFAForm {...buildProps()} />);

            expect(screen.getByLabelText('6-Digit Code')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Verify' })).toBeTruthy();
            expect(screen.getByRole('button', { name: /Resend Code/ })).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Back to Login' })).toBeTruthy();
        });

        it('does not render any alert by default', () => {
            render(<MFAForm {...buildProps()} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('starts with resend locked for the time the API gave', () => {
            render(<MFAForm {...buildProps(buildChallenge(45000))} />);

            expect(screen.getByRole('button', { name: /Resend Code \(45s\)/ }).hasAttribute('disabled')).toBe(true);
        });

        it('starts with resend open when the API timestamp is already past or unparseable', () => {
            const { unmount } = render(<MFAForm {...buildProps(buildChallenge(-1000))} />);
            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
            unmount();

            render(<MFAForm {...buildProps({ ...buildChallenge(), resendAvailableAt: 'not-a-date' })} />);
            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });
    });

    describe('back', () => {
        it('lets the user abandon the code step', () => {
            render(<MFAForm {...buildProps()} />);

            fireEvent.click(screen.getByRole('button', { name: 'Back to Login' }));

            expect(mockOnBack).toHaveBeenCalledTimes(1);
        });
    });

    describe('submit', () => {
        it('rejects a malformed code without calling the API', async () => {
            render(<MFAForm {...buildProps()} />);

            await submitCode('12ab');

            expect(screen.getByText('Please enter the 6-digit code.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('posts the code and token with credentials, so the API can set the session cookie', async () => {
            mockedAxios.mockResolvedValue({} as any);
            render(<MFAForm {...buildProps()} />);

            await submitCode('123456');

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: 'https://api.veterandb.com/mfa/verify',
                data: { mfaToken: 'mfa-token', oneTimePasscode: '123456' },
                withCredentials: true
            });
        });

        it('hands over to the login page on success and leaves the spinner up', async () => {
            mockedAxios.mockResolvedValue({} as any);
            render(<MFAForm {...buildProps()} />);

            await submitCode('123456');

            expect(mockOnLoginSuccess).toHaveBeenCalledTimes(1);
            expect(mockOnFormResponseReceived).not.toHaveBeenCalled();
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('shows the API message and does not log in when the code is rejected', async () => {
            mockedAxios.mockRejectedValue({ response: { data: { message: 'Incorrect code. 4 attempts remaining.' } } });
            render(<MFAForm {...buildProps()} />);

            await submitCode('123456');

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Incorrect code. 4 attempts remaining.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(mockOnLoginSuccess).not.toHaveBeenCalled();
        });

        it('falls back to the error message on a network failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));
            render(<MFAForm {...buildProps()} />);

            await submitCode('123456');

            expect(screen.getByText('Network Error')).toBeTruthy();
        });

        it('falls back to a generic message when the failure carries nothing', async () => {
            mockedAxios.mockRejectedValue({});
            render(<MFAForm {...buildProps()} />);

            await submitCode('123456');

            expect(screen.getByText('Something went wrong.')).toBeTruthy();
        });
    });

    describe('resend', () => {
        it('requests a new code, swaps in the fresh token, and restarts the countdown', async () => {
            render(<MFAForm {...buildProps(buildChallenge(-1000))} />);
            mockedAxios.mockResolvedValueOnce({
                data: {
                    data: { mfaToken: 'fresh-token', resendAvailableAt: new Date(Date.now() + 60000).toISOString() }
                }
            } as any);

            await clickResend();

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: 'https://api.veterandb.com/mfa/resend',
                data: { mfaToken: 'mfa-token' }
            });
            expect(screen.getByText('Code Sent')).toBeTruthy();
            expect(screen.getByRole('button', { name: /Resend Code \(\d+s\)/ }).hasAttribute('disabled')).toBe(true);

            mockedAxios.mockResolvedValueOnce({} as any);
            await submitCode('123456');

            expect(mockedAxios).toHaveBeenLastCalledWith(
                expect.objectContaining({ data: { mfaToken: 'fresh-token', oneTimePasscode: '123456' } })
            );
        });

        it('counts the cooldown down and re-enables the button', async () => {
            render(<MFAForm {...buildProps(buildChallenge(3000))} />);

            expect(screen.getByRole('button', { name: /Resend Code \(3s\)/ })).toBeTruthy();

            act(() => {
                jest.advanceTimersByTime(4000);
            });

            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });

        it('defaults the cooldown to 60 seconds and keeps the token when the response omits them', async () => {
            render(<MFAForm {...buildProps(buildChallenge(-1000))} />);
            mockedAxios.mockResolvedValueOnce({} as any);

            await clickResend();

            expect(screen.getByRole('button', { name: /Resend Code \(60s\)/ })).toBeTruthy();

            mockedAxios.mockResolvedValueOnce({} as any);
            await submitCode('123456');

            expect(mockedAxios).toHaveBeenLastCalledWith(
                expect.objectContaining({ data: { mfaToken: 'mfa-token', oneTimePasscode: '123456' } })
            );
        });

        it('resumes the server countdown on a 429', async () => {
            render(<MFAForm {...buildProps(buildChallenge(-1000))} />);
            mockedAxios.mockRejectedValueOnce({
                response: {
                    data: { message: 'Please wait 42 seconds before requesting another code.', retryAfterSeconds: 42 }
                }
            });

            await clickResend();

            expect(screen.getByText('Please wait 42 seconds before requesting another code.')).toBeTruthy();
            expect(screen.getByRole('button', { name: /Resend Code \(42s\)/ })).toBeTruthy();
        });

        it('shows the error without a countdown on other failures', async () => {
            render(<MFAForm {...buildProps(buildChallenge(-1000))} />);
            mockedAxios.mockRejectedValueOnce(new Error('Network Error'));

            await clickResend();

            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });

        it('falls back to a generic message when a resend failure carries nothing', async () => {
            render(<MFAForm {...buildProps(buildChallenge(-1000))} />);
            mockedAxios.mockRejectedValueOnce({});

            await clickResend();

            expect(screen.getByText('Something went wrong.')).toBeTruthy();
        });
    });

    it('stops the countdown timer on unmount', () => {
        const clearSpy = jest.spyOn(global, 'clearInterval');
        const { unmount } = render(<MFAForm {...buildProps()} />);

        unmount();

        expect(clearSpy).toHaveBeenCalled();
        clearSpy.mockRestore();
    });
});
