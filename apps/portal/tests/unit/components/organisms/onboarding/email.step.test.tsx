// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import EmailStep from '@/components/organisms/onboarding/email.step';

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
        <form aria-label='email-verify-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ errorMessage, label, name, placeholder }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input aria-label={label} id={name} name={name} placeholder={placeholder} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    ),
    ModalBody: ({ children }: any) => <div>{children}</div>,
    ModalHeader: ({ children }: any) => <div>{children}</div>
}));

const challenge = (token = 'verify-token', msFromNow = 60000) => ({
    data: { data: { emailVerificationToken: token, resendAvailableAt: new Date(Date.now() + msFromNow).toISOString() } }
});

const buildProps = (overrides: Record<string, unknown> = {}) => ({
    account: { id: '1', email: 'jane@mayday-command.com' } as any,
    onBusyChange: jest.fn(),
    onClose: jest.fn(),
    onLogout: jest.fn(),
    onStepComplete: jest.fn().mockResolvedValue(undefined),
    ...overrides
});

const renderStep = async (props = buildProps()) => {
    await act(async () => {
        render(<EmailStep {...props} />);
    });

    return props;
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

describe('EmailStep', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        process.env.NEXT_PUBLIC_API_URL = 'https://api.example.test';
        mockedAxios.mockResolvedValue(challenge());
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('on mount', () => {
        it('names the address the code went to', async () => {
            await renderStep();

            expect(screen.getByText('jane@mayday-command.com')).toBeTruthy();
            expect(screen.getByText('Verify Your Email')).toBeTruthy();
        });

        it('asks the API for the challenge, authenticated by the session cookie, and reports busy around it', async () => {
            const props = await renderStep();

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: 'https://api.example.test/verification/email/request',
                withCredentials: true
            });
            expect(props.onBusyChange).toHaveBeenNthCalledWith(1, true);
            expect(props.onBusyChange).toHaveBeenLastCalledWith(false);
        });

        it('starts the resend cooldown from the server figure', async () => {
            await renderStep();

            expect(screen.getByRole('button', { name: /Resend Code \(\d+s\)/ })).toBeTruthy();
        });

        it('shows the error and leaves submitting disabled when the request fails', async () => {
            mockedAxios.mockRejectedValueOnce({ response: { data: { message: 'Not allowed.' } } });

            await renderStep();

            expect(screen.getByText('Not allowed.')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Verify' }).hasAttribute('disabled')).toBe(true);
        });

        it('falls back to the error message on a network failure', async () => {
            mockedAxios.mockRejectedValueOnce(new Error('Network Error'));

            await renderStep();

            expect(screen.getByText('Network Error')).toBeTruthy();
        });

        it('stops the countdown timer on unmount', async () => {
            const clearSpy = jest.spyOn(global, 'clearInterval');
            await renderStep();

            const { unmount } = render(<EmailStep {...buildProps()} />);
            unmount();

            expect(clearSpy).toHaveBeenCalled();
            clearSpy.mockRestore();
        });
    });

    describe('submit', () => {
        it('rejects a malformed code without calling the API', async () => {
            await renderStep();
            mockedAxios.mockClear();

            await submitCode('12ab');

            expect(screen.getByText('Please enter the 6-digit code.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('posts the code and token to the confirm endpoint, then reports the step complete', async () => {
            const props = await renderStep();
            mockedAxios.mockResolvedValueOnce({} as any);

            await submitCode('123456');

            expect(mockedAxios).toHaveBeenLastCalledWith({
                method: 'post',
                url: 'https://api.example.test/verification/email/confirm',
                data: { emailVerificationToken: 'verify-token', oneTimePasscode: '123456' }
            });
            expect(props.onStepComplete).toHaveBeenCalledTimes(1);
        });

        it('shows the API message and does not advance when the code is rejected', async () => {
            const props = await renderStep();
            mockedAxios.mockRejectedValueOnce({
                response: { data: { message: 'Incorrect code. 4 attempts remaining.' } }
            });

            await submitCode('123456');

            expect(screen.getByText('Incorrect code. 4 attempts remaining.')).toBeTruthy();
            expect(props.onStepComplete).not.toHaveBeenCalled();
            expect(props.onBusyChange).toHaveBeenLastCalledWith(false);
        });
    });

    describe('resend', () => {
        it('requests a new code, swaps in the fresh token, and restarts the cooldown', async () => {
            await renderStep();
            act(() => {
                jest.advanceTimersByTime(61000);
            });
            mockedAxios.mockResolvedValueOnce(challenge('fresh-token'));

            await clickResend();

            expect(mockedAxios).toHaveBeenLastCalledWith({
                method: 'post',
                url: 'https://api.example.test/verification/email/resend',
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

        it('re-enables resend once the cooldown has run out', async () => {
            await renderStep();

            act(() => {
                jest.advanceTimersByTime(61000);
            });

            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });

        it('resumes the server countdown on a 429', async () => {
            await renderStep();
            act(() => {
                jest.advanceTimersByTime(61000);
            });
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
            await renderStep();
            act(() => {
                jest.advanceTimersByTime(61000);
            });
            mockedAxios.mockRejectedValueOnce(new Error('Network Error'));

            await clickResend();

            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Resend Code' }).hasAttribute('disabled')).toBe(false);
        });
    });

    describe('log out', () => {
        it('lets the user back out if the address is wrong', async () => {
            const props = await renderStep();

            fireEvent.click(screen.getByText('Wrong address? Log out'));

            expect(props.onLogout).toHaveBeenCalledTimes(1);
        });
    });
});
