// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import SetupRegisterForm from '../../../../../../src/components/molecules/forms/setup/register.molecule';

/** The props the HeroUI stand-ins below read. */
interface MockAlertProps {
    description?: string;
    title?: string;
}

interface MockButtonProps {
    children?: React.ReactNode;
    className?: string;
    type?: 'button' | 'reset' | 'submit';
}

interface MockFormProps {
    children?: React.ReactNode;
    onSubmit?: React.FormEventHandler<HTMLFormElement>;
}

interface MockInputProps {
    endContent?: React.ReactNode;
    errorMessage?: string;
    isInvalid?: boolean;
    label?: string;
    name?: string;
    placeholder?: string;
    type?: string;
}

interface MockLinkProps {
    children?: React.ReactNode;
    href?: string;
}

/** Stands in for `axios`, which the form calls as a function with a config object. */
const mockAxios = jest.fn();

/** Stands in for `Router.push`. */
const mockPush = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: (...args: unknown[]) => mockPush(...args) }
}));

jest.mock('@heroui/react', () => ({
    Alert: ({ description, title }: MockAlertProps) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, className, type }: MockButtonProps) => (
        <button className={className} type={type}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: MockFormProps) => (
        <form aria-label='setup-register-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ endContent, errorMessage, isInvalid, label, name, placeholder, type }: MockInputProps) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input aria-label={label} id={name} name={name} placeholder={placeholder} type={type} />
            {endContent}
            {isInvalid && errorMessage && <span>{errorMessage}</span>}
        </div>
    ),
    Link: ({ children, href }: MockLinkProps) => <a href={href}>{children}</a>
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
    onFormSubmit: mockOnFormSubmit
};

const validPassword = 'Sup3rSecure!';

const passwordFormatMessage =
    'Password must be 12-60 characters and include an uppercase letter, a lowercase letter, a number, and a special character.';

/** Fills every field, with `password` in both password fields. */
function fillForm(password = validPassword): void {
    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText('Last Name'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'Admin@Example.Test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
    fireEvent.change(screen.getByLabelText('Password Confirmation'), { target: { value: password } });
}

async function submitForm(): Promise<void> {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'setup-register-form' }));
    });
}

describe('SetupRegisterForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders every field and the submit button, with no alert', () => {
            render(<SetupRegisterForm {...defaultProps} />);

            expect(screen.getByLabelText('First Name')).toBeTruthy();
            expect(screen.getByLabelText('Last Name')).toBeTruthy();
            expect(screen.getByLabelText('Email')).toBeTruthy();
            expect(screen.getByLabelText('Password')).toBeTruthy();
            expect(screen.getByLabelText('Password Confirmation')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('password visibility', () => {
        it.each(['toggle password visibility', 'toggle password confirmation visibility'])(
            'switches the icon with "%s", and back',
            (label) => {
                render(<SetupRegisterForm {...defaultProps} />);

                fireEvent.click(screen.getByRole('button', { name: label }));
                expect(screen.getAllByTestId('eye-slash-filled-icon')).toHaveLength(1);

                fireEvent.click(screen.getByRole('button', { name: label }));
                expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
            }
        );
    });

    describe('pressed state', () => {
        it.each(['toggle password visibility', 'toggle password confirmation visibility'])(
            'says whether the password is shown, through the pressed state of "%s"',
            (label) => {
                render(<SetupRegisterForm {...defaultProps} />);

                const button = screen.getByRole('button', { name: label });

                expect(button.getAttribute('aria-pressed')).toBe('false');

                fireEvent.click(button);

                expect(button.getAttribute('aria-pressed')).toBe('true');
            }
        );
    });

    describe('validation', () => {
        it('shows the password rule and skips the API when the password is weak', async () => {
            render(<SetupRegisterForm {...defaultProps} />);
            fillForm('short1!');

            await submitForm();

            expect(screen.getByText(passwordFormatMessage)).toBeTruthy();
            expect(mockAxios).not.toHaveBeenCalled();
            expect(mockOnFormSubmit).not.toHaveBeenCalled();
        });

        it('shows every required field when the form is empty', async () => {
            render(<SetupRegisterForm {...defaultProps} />);

            await submitForm();

            expect(screen.getByText('Your first name is required.')).toBeTruthy();
            expect(screen.getByText('Your last name is required.')).toBeTruthy();
            expect(mockAxios).not.toHaveBeenCalled();
        });
    });

    describe('submit', () => {
        it('creates the admin with credentials, so the API can set the session cookie', async () => {
            mockAxios.mockResolvedValueOnce({ data: { data: { emailVerificationToken: 'verify-token' } } });

            render(<SetupRegisterForm {...defaultProps} />);
            fillForm();

            await submitForm();

            expect(mockOnFormSubmit).toHaveBeenCalled();
            expect(mockAxios).toHaveBeenCalledWith({
                data: {
                    email: 'admin@example.test',
                    firstName: 'Jane',
                    lastName: 'Doe',
                    password: validPassword,
                    passwordConfirm: validPassword
                },
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/account/setup-admin`,
                withCredentials: true
            });
        });

        it('sends the admin to the setup verify page with the token, keeping the spinner up', async () => {
            mockAxios.mockResolvedValueOnce({ data: { data: { emailVerificationToken: 'verify token' } } });

            render(<SetupRegisterForm {...defaultProps} />);
            fillForm();

            await submitForm();

            expect(mockPush).toHaveBeenCalledWith('/setup/verify?token=verify%20token');
            expect(mockOnFormResponseReceived).not.toHaveBeenCalled();
        });

        it('falls back to Login when the response carries no verification token', async () => {
            mockAxios.mockResolvedValueOnce({ data: {} });

            render(<SetupRegisterForm {...defaultProps} />);
            fillForm();

            await submitForm();

            expect(mockPush).toHaveBeenCalledWith('/login');
        });

        it('replaces the form with a Login link when the install already has an admin (409)', async () => {
            mockAxios.mockRejectedValueOnce({
                response: { data: { message: 'This install already has an admin.' }, status: 409 }
            });

            render(<SetupRegisterForm {...defaultProps} />);
            fillForm();

            await submitForm();

            expect(screen.getByText('Setup Complete')).toBeTruthy();
            expect(screen.getByText('This install already has an admin.')).toBeTruthy();
            expect(screen.getByRole('link', { name: 'Login' }).getAttribute('href')).toBe('/login');
            expect(screen.queryByRole('form', { name: 'setup-register-form' })).toBeNull();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows the API error and keeps the form when the email is already used (403)', async () => {
            mockAxios.mockRejectedValueOnce({
                response: { data: { message: 'An account already uses this email address.' }, status: 403 }
            });

            render(<SetupRegisterForm {...defaultProps} />);
            fillForm();

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('An account already uses this email address.')).toBeTruthy();
            expect(screen.getByRole('form', { name: 'setup-register-form' })).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows the error on a network failure with no response', async () => {
            mockAxios.mockRejectedValueOnce(new Error('Network Error'));

            render(<SetupRegisterForm {...defaultProps} />);
            fillForm();

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(screen.queryByText('Setup Complete')).toBeNull();
        });
    });
});
