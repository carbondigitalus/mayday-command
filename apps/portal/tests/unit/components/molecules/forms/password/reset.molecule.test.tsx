// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import PasswordResetForm from '../../../../../../src/components/molecules/forms/password/reset.molecule';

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
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='password-reset-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Link: ({ children, href }: any) => <a href={href}>{children}</a>,
    Input: ({ label, name, type, placeholder, endContent, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input aria-label={label} id={name} name={name} type={type} placeholder={placeholder} />
            {endContent}
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

jest.mock('../../../../../../src/components/atoms/icons/eye-filled.atom', () => {
    return function MockEyeFilledIcon() {
        return <div data-testid='eye-filled-icon' />;
    };
});

jest.mock('../../../../../../src/components/atoms/icons/eye-slash-filled.atom', () => {
    return function MockEyeSlashFilledIcon() {
        return <div data-testid='eye-slash-filled-icon' />;
    };
});

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const defaultProps = {
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit,
    token: 'reset-token-123'
};

const VALID_PASSWORD = 'Sup3rSecure!';

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'password-reset-form' }));
    });
};

describe('PasswordResetForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the password fields and submit button', () => {
            render(<PasswordResetForm {...defaultProps} />);

            expect(screen.getByLabelText('Password')).toBeTruthy();
            expect(screen.getByLabelText('Password Confirmation')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
        });

        it('does not render any alert by default', () => {
            render(<PasswordResetForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('pressed state', () => {
        it.each(['toggle password visibility', 'toggle password confirmation visibility'])(
            'says whether the password is shown, through the pressed state of "%s"',
            (label) => {
                render(<PasswordResetForm {...defaultProps} />);

                const button = screen.getByRole('button', { name: label });

                expect(button.getAttribute('aria-pressed')).toBe('false');

                fireEvent.click(button);

                expect(button.getAttribute('aria-pressed')).toBe('true');
            }
        );
    });

    describe('togglePasswordVisibility', () => {
        it('toggles the password field icon', () => {
            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));

            expect(screen.getByTestId('eye-slash-filled-icon')).toBeTruthy();
        });

        it('toggles the password field icon back off', () => {
            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));
            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));

            expect(screen.getAllByTestId('eye-filled-icon')).toHaveLength(2);
            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });

        it('toggles the password confirmation field icon', () => {
            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password confirmation visibility' }));

            expect(screen.getAllByTestId('eye-slash-filled-icon')).toHaveLength(1);
        });

        it('toggles the password confirmation field icon back off', () => {
            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password confirmation visibility' }));
            fireEvent.click(screen.getByRole('button', { name: 'toggle password confirmation visibility' }));

            expect(screen.getAllByTestId('eye-filled-icon')).toHaveLength(2);
            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });
    });

    const PASSWORD_FORMAT_MESSAGE =
        'Password must be 12-60 characters and include an uppercase letter, a lowercase letter, a number, and a special character.';

    describe('schema validation', () => {
        it('shows a validation error when the password is too long', async () => {
            render(<PasswordResetForm {...defaultProps} />);

            const tooLongPassword = `Sup3rSecure!${'a'.repeat(60)}`;
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: tooLongPassword } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: tooLongPassword } });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
            expect(mockOnFormSubmit).not.toHaveBeenCalled();
        });

        it('shows a validation error when the password is missing a required character class', async () => {
            render(<PasswordResetForm {...defaultProps} />);

            const missingSpecialCharPassword = 'Sup3rSecureNoSpecial';
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: missingSpecialCharPassword } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), {
                target: { value: missingSpecialCharPassword }
            });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });
    });

    describe('submitForm', () => {
        it('shows a validation error and skips the API call when the password is too short', async () => {
            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'short1!' } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: 'short1!' } });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('sends the token in the body with the new passwords, and accepts the session cookie', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(mockOnFormSubmit).toHaveBeenCalled();
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: expect.stringMatching(/\/account\/password-reset$/),
                data: { password: VALID_PASSWORD, passwordConfirm: VALID_PASSWORD, token: defaultProps.token },
                withCredentials: true
            });
        });

        it('shows the error alert and calls onFormResponseReceived on API failure', async () => {
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'Reset token expired.' } }
            });

            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Reset token expired.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows a fallback error alert on a network failure with no HTTP response', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));

            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows the default error alert when the rejection carries no response or message', async () => {
            mockedAxios.mockRejectedValue({});

            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Something went wrong.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows the success notice, then sends the signed-in user to the dashboard', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({ data: { data: { status: 'success' } } } as any);

            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Password Updated')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
            expect(Router.push).not.toHaveBeenCalled();

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            expect(Router.push).toHaveBeenCalledWith('/');
            jest.useRealTimers();
        });

        it('sends the user to login when the API asks for a second factor instead of signing them in', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({ data: { data: { mfaRequired: true, mfaToken: 'mfa-token' } } } as any);

            render(<PasswordResetForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            expect(Router.push).toHaveBeenCalledWith('/login');
            jest.useRealTimers();
        });

        it('shows a validation error and skips the API call when the form data is missing those fields', async () => {
            const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

            render(<PasswordResetForm {...defaultProps} />);

            await submitForm();

            /** With both fields falling back to '', the empty password fails validation
             * before the API call is ever made. */
            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();

            formDataGetSpy.mockRestore();
        });
    });

    describe('render without a token', () => {
        it('shows the incomplete link notice and a way back to forgot password instead of the form', () => {
            render(<PasswordResetForm {...defaultProps} token='' />);

            expect(screen.getByText('Incomplete Link')).toBeTruthy();
            expect(screen.getByText('Forgot Password').closest('a')?.getAttribute('href')).toBe('/password/forgot');
            expect(screen.queryByRole('form', { name: 'password-reset-form' })).toBeNull();
        });
    });

    describe('render with a defensive state', () => {
        it('falls back to a default error description when errorMessage is not set', () => {
            const ref = React.createRef<PasswordResetForm>();

            render(<PasswordResetForm {...defaultProps} ref={ref} />);

            act(() => {
                ref.current?.setState({ isError: true, errorMessage: undefined as unknown as string });
            });

            expect(screen.getByText('Something went wrong.')).toBeTruthy();
        });
    });
});
