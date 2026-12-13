// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import LoginForm from '../../../../../src/components/molecules/forms/login.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isDisabled, ...props }: any) => (
        <button disabled={isDisabled} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='login-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, endContent, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input aria-label={label} id={name} name={name} type={type} placeholder={placeholder} />
            {endContent}
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

jest.mock('../../../../../src/components/atoms/icons/eye-filled.atom', () => {
    return function MockEyeFilledIcon() {
        return <div data-testid='eye-filled-icon' />;
    };
});

jest.mock('../../../../../src/components/atoms/icons/eye-slash-filled.atom', () => {
    return function MockEyeSlashFilledIcon() {
        return <div data-testid='eye-slash-filled-icon' />;
    };
});

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();
const mockOnLoginSuccess = jest.fn();
const mockOnMFARequired = jest.fn();

const defaultProps = {
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit,
    onLoginSuccess: mockOnLoginSuccess,
    onMFARequired: mockOnMFARequired
};

describe('LoginForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the email and password inputs', () => {
            render(<LoginForm {...defaultProps} />);

            expect(screen.getByLabelText('Email')).toBeTruthy();
            expect(screen.getByLabelText('Password')).toBeTruthy();
        });

        it('renders the submit button', () => {
            render(<LoginForm {...defaultProps} />);

            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
        });

        it('does not render any alert by default', () => {
            render(<LoginForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('renders the EyeFilledIcon when password is hidden', () => {
            render(<LoginForm {...defaultProps} />);

            expect(screen.getByTestId('eye-filled-icon')).toBeTruthy();
            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });

        it("says whether the password is shown, through the button's pressed state", () => {
            render(<LoginForm {...defaultProps} />);

            const button = screen.getByRole('button', { name: 'toggle password visibility' });

            expect(button.getAttribute('aria-pressed')).toBe('false');

            fireEvent.click(button);

            expect(button.getAttribute('aria-pressed')).toBe('true');
        });
    });

    describe('togglePasswordVisibility', () => {
        it('toggles to EyeSlashFilledIcon when password visibility is toggled on', () => {
            render(<LoginForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));

            expect(screen.getByTestId('eye-slash-filled-icon')).toBeTruthy();
            expect(screen.queryByTestId('eye-filled-icon')).toBeNull();
        });

        it('toggles back to EyeFilledIcon when password visibility is toggled off', () => {
            render(<LoginForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));
            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));

            expect(screen.getByTestId('eye-filled-icon')).toBeTruthy();
            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });
    });

    const fillValidCredentials = () => {
        fireEvent.change(screen.getByLabelText('Email'), {
            target: { value: 'jane@veterandb.com' }
        });
        fireEvent.change(screen.getByLabelText('Password'), {
            target: { value: 'anything' }
        });
    };

    describe('submitLogin', () => {
        it('calls onFormSubmit when the form is submitted', async () => {
            mockedAxios.mockResolvedValue({ data: {} } as any);

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(mockOnFormSubmit).toHaveBeenCalled();
        });

        it('sends the email lowercased however it was typed', async () => {
            mockedAxios.mockResolvedValue({ data: {} } as any);

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();
            fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'Jane.Doe@VeteranDB.com' } });

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ email: 'jane.doe@veterandb.com' }) })
            );
        });

        it('calls onLoginSuccess and leaves the spinner up on success', async () => {
            mockedAxios.mockResolvedValue({ data: { accessToken: 'token123' } } as any);

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(mockOnLoginSuccess).toHaveBeenCalled();
            expect(mockOnFormResponseReceived).not.toHaveBeenCalled();
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('hands a second-factor challenge to the page instead of treating it as a login', async () => {
            const challenge = {
                destination: 'j***@carbondigital.us',
                method: 'email',
                mfaRequired: true,
                mfaToken: 'mfa-token',
                resendAvailableAt: '2026-10-11T12:01:00.000Z'
            };
            mockedAxios.mockResolvedValue({ data: { data: challenge } } as any);

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(mockOnMFARequired).toHaveBeenCalledWith(challenge);
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
            expect(mockOnLoginSuccess).not.toHaveBeenCalled();
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('still treats a plain session response as a login', async () => {
            mockedAxios.mockResolvedValue({ data: { data: { status: 'success', accessToken: 'token123' } } } as any);

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(mockOnLoginSuccess).toHaveBeenCalled();
            expect(mockOnMFARequired).not.toHaveBeenCalled();
        });

        it('does not fail when a challenge arrives and the page gave no handler for it', async () => {
            mockedAxios.mockResolvedValue({ data: { data: { mfaRequired: true, mfaToken: 'mfa-token' } } } as any);

            render(<LoginForm {...defaultProps} onMFARequired={undefined} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(mockOnLoginSuccess).not.toHaveBeenCalled();
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'Invalid credentials.' } }
            });

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Invalid credentials.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
            expect(mockOnLoginSuccess).not.toHaveBeenCalled();
        });

        it('shows a fallback error alert on a network failure with no HTTP response', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
            expect(mockOnLoginSuccess).not.toHaveBeenCalled();
        });

        it('shows the default error alert when the rejection carries no response or message', async () => {
            mockedAxios.mockRejectedValue({});

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Something went wrong.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows validation errors and skips the API call when the form data is missing those fields', async () => {
            const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

            render(<LoginForm {...defaultProps} />);

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(screen.getByText('Please enter a valid email.')).toBeTruthy();
            expect(screen.getByText('Please enter your password.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();

            formDataGetSpy.mockRestore();
        });
    });

    describe('lockout countdown', () => {
        beforeEach(() => {
            jest.useFakeTimers();
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        const submitLockedOut = async () => {
            mockedAxios.mockRejectedValue({
                response: {
                    data: {
                        message: 'Too many incorrect passwords. Please try again in 15 minutes.',
                        retryAfterSeconds: 900
                    },
                    status: 429
                }
            });

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });
        };

        it('shows the lockout message and holds the button with the time left', async () => {
            await submitLockedOut();

            expect(screen.getByText('Too many incorrect passwords. Please try again in 15 minutes.')).toBeTruthy();

            const button = screen.getByRole('button', { name: 'Try again in 15:00' });
            expect(button.hasAttribute('disabled')).toBe(true);
        });

        it('counts down each second', async () => {
            await submitLockedOut();

            act(() => {
                jest.advanceTimersByTime(65 * 1000);
            });

            expect(screen.getByRole('button', { name: 'Try again in 13:55' })).toBeTruthy();
        });

        it('frees the form and clears the message when the lockout ends', async () => {
            await submitLockedOut();

            act(() => {
                jest.advanceTimersByTime(901 * 1000);
            });

            const button = screen.getByRole('button', { name: 'Submit' });
            expect(button.hasAttribute('disabled')).toBe(false);
            expect(screen.queryByText('Error Received')).toBeNull();
        });

        it('does not hold the form for an ordinary wrong password', async () => {
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'Email or password incorrect.' }, status: 403 }
            });

            render(<LoginForm {...defaultProps} />);
            fillValidCredentials();

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'login-form' }));
            });

            expect(screen.getByRole('button', { name: 'Submit' }).hasAttribute('disabled')).toBe(false);
        });
    });

    describe('render with a defensive state', () => {
        it('falls back to a default error description when errorMessage is not set', () => {
            const ref = React.createRef<LoginForm>();

            render(<LoginForm {...defaultProps} ref={ref} />);

            act(() => {
                ref.current?.setState({ isError: true, errorMessage: undefined as unknown as string });
            });

            expect(screen.getByText('Something went wrong.')).toBeTruthy();
        });
    });
});
