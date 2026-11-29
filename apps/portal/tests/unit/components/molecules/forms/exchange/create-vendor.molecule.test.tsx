import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import ExchangeCreateVendorForm from '@/components/molecules/forms/exchange/create-vendor.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isLoading, ...props }: any) => (
        <button aria-busy={isLoading} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='exchange-create-vendor-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, endContent, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} placeholder={placeholder} />
            {endContent}
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

jest.mock('@/components/atoms/EyeFilledIcon', () => {
    return function MockEyeFilledIcon() {
        return <div data-testid='eye-filled-icon' />;
    };
});

jest.mock('@/components/atoms/EyeSlashFilledIcon', () => {
    return function MockEyeSlashFilledIcon() {
        return <div data-testid='eye-slash-filled-icon' />;
    };
});

const account: any = {
    email: 'jane@mayday-command.com',
    firstName: 'Jane',
    lastName: 'Doe'
};

const VALID_PASSWORD = 'Sup3rSecure!';

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'exchange-create-vendor-form' }));
    });
};

describe('ExchangeCreateVendorForm', () => {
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
        it('renders the password and password confirmation fields', () => {
            render(<ExchangeCreateVendorForm account={account} />);

            expect(screen.getByLabelText('Password')).toBeTruthy();
            expect(screen.getByLabelText('Password Confirmation')).toBeTruthy();
        });

        it('renders the create vendor account button', () => {
            render(<ExchangeCreateVendorForm account={account} />);

            expect(screen.getByRole('button', { name: 'Create Vendor Account' })).toBeTruthy();
        });

        it('renders the EyeFilledIcon for both fields by default', () => {
            render(<ExchangeCreateVendorForm account={account} />);

            expect(screen.getAllByTestId('eye-filled-icon')).toHaveLength(2);
        });
    });

    describe('togglePasswordVisibility', () => {
        it('toggles the password field to text and back', () => {
            render(<ExchangeCreateVendorForm account={account} />);

            const [toggleButton] = screen.getAllByRole('button', {
                name: 'toggle password visibility'
            });

            expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');

            fireEvent.click(toggleButton);
            expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');

            fireEvent.click(toggleButton);
            expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
        });

        it('toggles the password confirmation field to text and back', () => {
            render(<ExchangeCreateVendorForm account={account} />);

            const [, toggleConfirmButton] = screen.getAllByRole('button', {
                name: 'toggle password visibility'
            });

            expect(screen.getByLabelText('Password Confirmation')).toHaveAttribute('type', 'password');

            fireEvent.click(toggleConfirmButton);
            expect(screen.getByLabelText('Password Confirmation')).toHaveAttribute('type', 'text');

            fireEvent.click(toggleConfirmButton);
            expect(screen.getByLabelText('Password Confirmation')).toHaveAttribute('type', 'password');
        });
    });

    describe('submitForm', () => {
        it('calls axios with the account details and matching passwords', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({ statusText: 'OK' });

            render(<ExchangeCreateVendorForm account={account} />);

            fireEvent.change(screen.getByLabelText('Password'), {
                target: { value: VALID_PASSWORD }
            });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), {
                target: { value: VALID_PASSWORD }
            });

            await submitForm();

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: expect.stringContaining('/exchange/vendor'),
                    data: {
                        email: 'jane@mayday-command.com',
                        password: VALID_PASSWORD,
                        username: 'jane@mayday-command.com',
                        first_name: 'Jane',
                        last_name: 'Doe',
                        roles: ['seller']
                    }
                })
            );

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            jest.useRealTimers();
        });

        it('shows the error alert when the create call fails', async () => {
            mockedAxios.mockRejectedValue(new Error('Create failed'));

            render(<ExchangeCreateVendorForm account={account} />);

            fireEvent.change(screen.getByLabelText('Password'), {
                target: { value: VALID_PASSWORD }
            });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), {
                target: { value: VALID_PASSWORD }
            });

            await submitForm();

            expect(mockedAxios).toHaveBeenCalled();
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Create failed')).toBeTruthy();
        });

        it('shows a validation error and skips the API call when the passwords do not match', async () => {
            render(<ExchangeCreateVendorForm account={account} />);

            fireEvent.change(screen.getByLabelText('Password'), {
                target: { value: VALID_PASSWORD }
            });
            fireEvent.change(screen.getByLabelText('Password Confirmation'), {
                target: { value: 'DoesNotMatch1!' }
            });

            await submitForm();

            expect(screen.getByText('Passwords do not match.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });
    });
});
