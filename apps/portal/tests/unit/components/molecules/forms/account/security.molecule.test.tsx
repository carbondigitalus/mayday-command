import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import AccountSecurityForm from '@/components/molecules/forms/account/security.molecule';

jest.mock('axios');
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
        <form aria-label='account-security-form' onSubmit={onSubmit}>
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

jest.mock('@/components/atoms/icons/eye-filled.atom', () => {
    return function MockEyeFilledIcon() {
        return <div data-testid='eye-filled-icon' />;
    };
});

jest.mock('@/components/atoms/icons/eye-slash-filled.atom', () => {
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
const CURRENT_PASSWORD = 'Old-Pass-1!';

const renderForm = () => render(<AccountSecurityForm {...defaultProps} />);

const fillCurrentPassword = (value = CURRENT_PASSWORD) =>
    fireEvent.change(screen.getByLabelText('Current Password'), { target: { value } });

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'account-security-form' }));
    });
};

describe('AccountSecurityForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
        (console.log as jest.Mock).mockRestore();
        (console.error as jest.Mock).mockRestore();
    });

    describe('render', () => {
        it('renders the current password, new password and confirmation fields', () => {
            renderForm();

            expect(screen.getByLabelText('Current Password')).toBeTruthy();
            expect(screen.getByLabelText('New Password')).toBeTruthy();
            expect(screen.getByLabelText('New Password Confirmation')).toBeTruthy();
        });

        it('does not render any alert by default', () => {
            renderForm();

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('renders the EyeFilledIcon for all three fields by default', () => {
            renderForm();

            expect(screen.getAllByTestId('eye-filled-icon')).toHaveLength(3);
            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });
    });

    describe('pressed state', () => {
        it.each([
            'toggle current password visibility',
            'toggle password visibility',
            'toggle password confirmation visibility'
        ])('says whether the password is shown, through the pressed state of "%s"', (label) => {
            renderForm();

            const button = screen.getByRole('button', { name: label });

            expect(button.getAttribute('aria-pressed')).toBe('false');

            fireEvent.click(button);

            expect(button.getAttribute('aria-pressed')).toBe('true');
        });
    });

    describe('togglePasswordVisibility', () => {
        it('toggles the current password field icon', () => {
            renderForm();

            fireEvent.click(screen.getByRole('button', { name: 'toggle current password visibility' }));

            expect(screen.getAllByTestId('eye-slash-filled-icon')).toHaveLength(1);

            fireEvent.click(screen.getByRole('button', { name: 'toggle current password visibility' }));

            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });

        it('toggles the password field icon', () => {
            renderForm();

            fireEvent.click(
                screen.getByRole('button', {
                    name: 'toggle password visibility'
                })
            );

            expect(screen.getAllByTestId('eye-slash-filled-icon')).toHaveLength(1);

            fireEvent.click(
                screen.getByRole('button', {
                    name: 'toggle password visibility'
                })
            );

            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });

        it('toggles the password confirmation field icon', () => {
            renderForm();

            fireEvent.click(
                screen.getByRole('button', {
                    name: 'toggle password confirmation visibility'
                })
            );

            expect(screen.getAllByTestId('eye-slash-filled-icon')).toHaveLength(1);

            fireEvent.click(
                screen.getByRole('button', {
                    name: 'toggle password confirmation visibility'
                })
            );

            expect(screen.queryByTestId('eye-slash-filled-icon')).toBeNull();
        });
    });

    describe('submitForm', () => {
        it('calls onFormSubmit when the form is submitted with valid passwords', async () => {
            mockedAxios.mockResolvedValue({ statusText: 'OK' });

            renderForm();
            fillCurrentPassword();

            fireEvent.change(screen.getByLabelText('New Password'), {
                target: { value: VALID_PASSWORD }
            });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), {
                target: { value: VALID_PASSWORD }
            });

            await submitForm();

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        });

        it('submits the API call with valid passwords', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({ statusText: 'OK' });

            renderForm();
            fillCurrentPassword();

            fireEvent.change(screen.getByLabelText('New Password'), {
                target: { value: VALID_PASSWORD }
            });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), {
                target: { value: VALID_PASSWORD }
            });

            await submitForm();

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'patch',
                    url: expect.stringMatching(/\/account\/password-change$/),
                    data: {
                        currentPassword: CURRENT_PASSWORD,
                        password: VALID_PASSWORD,
                        passwordConfirm: VALID_PASSWORD
                    }
                })
            );

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            jest.useRealTimers();
        });

        const PASSWORD_FORMAT_MESSAGE =
            'Password must be 12-60 characters and include an uppercase letter, a lowercase letter, a number, and a special character.';

        it('shows a validation error and skips the API call when the password is too short', async () => {
            renderForm();

            fireEvent.change(screen.getByLabelText('New Password'), {
                target: { value: 'short1!' }
            });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), {
                target: { value: 'short1!' }
            });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
            expect(mockOnFormSubmit).not.toHaveBeenCalled();
        });

        it('shows a validation error when the password is too long', async () => {
            renderForm();

            const tooLong = `Aa1!${'a'.repeat(60)}`;
            fireEvent.change(screen.getByLabelText('New Password'), {
                target: { value: tooLong }
            });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), {
                target: { value: tooLong }
            });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('shows a validation error when the password does not meet the character requirements', async () => {
            renderForm();

            fireEvent.change(screen.getByLabelText('New Password'), {
                target: { value: 'alllowercase1234' }
            });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), {
                target: { value: 'alllowercase1234' }
            });

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('shows the error alert and calls onFormResponseReceived on API failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Password update failed'));

            renderForm();
            fillCurrentPassword();

            fireEvent.change(screen.getByLabelText('New Password'), {
                target: { value: VALID_PASSWORD }
            });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), {
                target: { value: VALID_PASSWORD }
            });

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Password update failed')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
        });

        it('needs the current password, and skips the API call without it', async () => {
            renderForm();

            fireEvent.change(screen.getByLabelText('New Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Please enter your current password.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('does not hold the current password to the strength rule, so an older weak one can be entered', async () => {
            mockedAxios.mockResolvedValue({ statusText: 'OK' });
            renderForm();

            fillCurrentPassword('weak');
            fireEvent.change(screen.getByLabelText('New Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ currentPassword: 'weak' }) })
            );
        });

        it('shows what the API says when the current password is wrong', async () => {
            mockedAxios.mockRejectedValue({
                message: 'Request failed with status code 403',
                response: { data: { message: 'Current password is incorrect.' } }
            });
            renderForm();

            fillCurrentPassword('wrong');
            fireEvent.change(screen.getByLabelText('New Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Current password is incorrect.')).toBeTruthy();
            expect(screen.queryByText('Request failed with status code 403')).toBeNull();
        });

        it('joins several API validation messages into one', async () => {
            mockedAxios.mockRejectedValue({
                message: 'Request failed with status code 400',
                response: { data: { message: ['Too short.', 'Needs a number.'] } }
            });
            renderForm();

            fillCurrentPassword();
            fireEvent.change(screen.getByLabelText('New Password'), { target: { value: VALID_PASSWORD } });
            fireEvent.change(screen.getByLabelText('New Password Confirmation'), { target: { value: VALID_PASSWORD } });

            await submitForm();

            expect(screen.getByText('Too short. Needs a number.')).toBeTruthy();
        });

        it('shows a validation error and skips the API call when the form data is missing those fields', async () => {
            const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

            renderForm();

            await submitForm();

            expect(screen.getByText(PASSWORD_FORMAT_MESSAGE)).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();

            formDataGetSpy.mockRestore();
        });
    });

    describe('render with a defensive state', () => {
        it('falls back to a default error description when errorMessage is not set', () => {
            const ref = React.createRef<AccountSecurityForm>();

            render(<AccountSecurityForm {...defaultProps} ref={ref} />);

            act(() => {
                ref.current?.setState({
                    isError: true,
                    errorMessage: undefined as unknown as string
                });
            });

            expect(screen.getByText('Something went wrong.')).toBeTruthy();
        });
    });
});
