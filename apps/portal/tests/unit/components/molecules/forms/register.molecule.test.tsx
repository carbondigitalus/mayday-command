// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import RegisterForm from '../../../../../src/components/molecules/forms/register.molecule';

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
        <form aria-label='register-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({
        label,
        name,
        type,
        placeholder,
        endContent,
        defaultValue,
        value,
        onChange,
        isReadOnly,
        description,
        errorMessage,
        isInvalid
    }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                placeholder={placeholder}
                {...(value !== undefined ? { value, onChange } : { defaultValue })}
                readOnly={isReadOnly}
            />
            {description && <p>{description}</p>}
            {endContent}
            {isInvalid && errorMessage && <span>{errorMessage}</span>}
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

const defaultProps = {
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const VALID_PASSWORD = 'Sup3rSecure!';

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'register-form' }));
    });
};

describe('RegisterForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders all fields and the submit button', () => {
            render(<RegisterForm {...defaultProps} />);

            expect(screen.getByLabelText('First Name')).toBeTruthy();
            expect(screen.getByLabelText('Last Name')).toBeTruthy();
            expect(screen.getByLabelText('Email')).toBeTruthy();
            expect(screen.getByLabelText('Password')).toBeTruthy();
            expect(screen.getByLabelText('Password Confirmation')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
        });

        it('does not render any alert by default', () => {
            render(<RegisterForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('leaves the email field editable and empty when no prefillEmail is given', () => {
            render(<RegisterForm {...defaultProps} />);

            const emailInput = screen.getByLabelText<HTMLInputElement>('Email');
            expect(emailInput.readOnly).toBe(false);
            expect(emailInput.value).toBe('');
        });

        it('accepts typed input in the email field when it is not locked to an invite', () => {
            render(<RegisterForm {...defaultProps} />);

            const emailInput = screen.getByLabelText<HTMLInputElement>('Email');
            fireEvent.change(emailInput, { target: { value: 'typed@example.test' } });

            expect(emailInput.value).toBe('typed@example.test');
        });

        it('prefills and locks the email field when prefillEmail is given', () => {
            render(<RegisterForm {...defaultProps} prefillEmail='jane@example.test' />);

            const emailInput = screen.getByLabelText<HTMLInputElement>('Email');
            expect(emailInput.readOnly).toBe(true);
            expect(emailInput.value).toBe('jane@example.test');
            expect(screen.getByText('This invitation was sent to this email address.')).toBeTruthy();
        });

        /** Regression test: RegisterPage only learns prefillEmail asynchronously
         * (it reads the URL in componentDidMount, client-only), so this form
         * always mounts once with prefillEmail empty first, then re-renders
         * with the real value — `defaultValue` alone would leave the DOM input
         * stuck blank on that second render since React never re-applies
         * `defaultValue` to an already-mounted uncontrolled input. */
        it('still shows the prefilled email when it arrives after the initial mount, not just when passed up front', () => {
            const { rerender } = render(<RegisterForm {...defaultProps} prefillEmail='' />);

            rerender(<RegisterForm {...defaultProps} prefillEmail='jane@example.test' />);

            const emailInput = screen.getByLabelText<HTMLInputElement>('Email');
            expect(emailInput.value).toBe('jane@example.test');
            expect(emailInput.readOnly).toBe(true);
        });
    });

    describe('pressed state', () => {
        it.each(['toggle password visibility', 'toggle password confirmation visibility'])(
            'says whether the password is shown, through the pressed state of "%s"',
            (label) => {
                render(<RegisterForm {...defaultProps} />);

                const button = screen.getByRole('button', { name: label });

                expect(button.getAttribute('aria-pressed')).toBe('false');

                fireEvent.click(button);

                expect(button.getAttribute('aria-pressed')).toBe('true');
            }
        );
    });

    describe('togglePasswordVisibility', () => {
        it('toggles the password field icon', () => {
            render(<RegisterForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));

            expect(screen.getByTestId('eye-slash-filled-icon')).toBeTruthy();
        });

        it('toggles the password field icon back off', () => {
            render(<RegisterForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));
            fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));

            expect(screen.getAllByTestId('eye-filled-icon')).toHaveLength(2);
            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });

        it('toggles the password confirmation field icon', () => {
            render(<RegisterForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password confirmation visibility' }));

            expect(screen.getAllByTestId('eye-slash-filled-icon')).toHaveLength(1);
        });

        it('toggles the password confirmation field icon back off', () => {
            render(<RegisterForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'toggle password confirmation visibility' }));
            fireEvent.click(screen.getByRole('button', { name: 'toggle password confirmation visibility' }));

            expect(screen.getAllByTestId('eye-filled-icon')).toHaveLength(2);
            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });
    });

    const PASSWORD_FORMAT_MESSAGE =
        'Password must be 12-60 characters and include an uppercase letter, a lowercase letter, a number, and a special character.';

    const fillRequiredFields = () => {
        fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Jane' } });
        fireEvent.change(screen.getByLabelText('Last Name'), { target: { value: 'Doe' } });
        fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jane@example.test' } });
    };

    describe('schema validation', () => {
        it('shows a validation error when the password is too long', async () => {
            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();

            const tooLongPassword = `Sup3rSecure!${'a'.repeat(60)}`;
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: tooLongPassword } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: tooLongPassword } });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
            expect(mockOnFormSubmit).not.toHaveBeenCalled();
        });

        it('shows a validation error when the password is missing a required character class', async () => {
            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();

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

    describe('submitRegister', () => {
        it('calls onFormSubmit when the form is submitted', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(mockOnFormSubmit).toHaveBeenCalled();
        });

        it('shows a validation error and skips the API call when the password is too short', async () => {
            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'short1!' } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: 'short1!' } });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('submits the API call with valid passwords', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'typed@example.test' } });
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: expect.stringContaining('/account/register/'),
                    data: expect.objectContaining({ email: 'typed@example.test' })
                })
            );
        });

        it('sends the email lowercased however it was typed', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'Jane.Doe@Example.Test' } });
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ email: 'jane.doe@example.test' }) })
            );
        });

        it('shows the error alert and calls onFormResponseReceived on API failure', async () => {
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'Email already in use.' } }
            });

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Email already in use.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows a fallback error alert on a network failure with no HTTP response', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('redirects to the email verification page after a successful registration', async () => {
            mockedAxios.mockResolvedValue({ data: { data: { emailVerificationToken: 'verify-token' } } } as any);

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(Router.push).toHaveBeenCalledWith('/verify/email?token=verify-token');
            expect(mockOnFormResponseReceived).not.toHaveBeenCalled();
        });

        it('falls back to Login when the response carries no verification token', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(Router.push).toHaveBeenCalledWith('/login');
        });

        it('redirects to the verification page with the invitation token appended when one was provided', async () => {
            mockedAxios.mockResolvedValue({ data: { data: { emailVerificationToken: 'verify-token' } } } as any);

            render(<RegisterForm {...defaultProps} invitationToken='abc 123' />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(Router.push).toHaveBeenCalledWith('/verify/email?token=verify-token&invitationToken=abc%20123');
        });

        it('carries the invitation token to Login when the response carries no verification token', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<RegisterForm {...defaultProps} invitationToken='abc123' />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(Router.push).toHaveBeenCalledWith('/login?invitationToken=abc123');
        });

        it('shows the default error alert when the rejection carries no response or message', async () => {
            mockedAxios.mockRejectedValue({});

            render(<RegisterForm {...defaultProps} />);
            fillRequiredFields();
            fireEvent.change(screen.getByLabelText('Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Something went wrong.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows validation errors and skips the API call when the form data is missing those fields', async () => {
            const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

            render(<RegisterForm {...defaultProps} />);

            await submitForm();

            /** With every field falling back to '', every required field fails validation
             * before the API call is ever made. */
            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(screen.getByText('Your first name is required.')).toBeTruthy();
            expect(screen.getByText('Your last name is required.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();

            formDataGetSpy.mockRestore();
        });
    });

    describe('render with a defensive state', () => {
        it('falls back to a default error description when errorMessage is not set', () => {
            const ref = React.createRef<RegisterForm>();

            render(<RegisterForm {...defaultProps} ref={ref} />);

            act(() => {
                ref.current?.setState({ isError: true, errorMessage: undefined as unknown as string });
            });

            expect(screen.getByText('Something went wrong.')).toBeTruthy();
        });
    });
});
