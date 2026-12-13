import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import AccountDetailsForm from '@/components/molecules/forms/account/details.molecule';
import AccountContext from '@/utils/context/account.context';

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
        <form aria-label='account-details-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, isDisabled, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                aria-label={label}
                id={name}
                name={name}
                type={type}
                defaultValue={defaultValue}
                disabled={isDisabled}
                readOnly
            />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const account: any = {
    email: 'jane@mayday-command.com',
    firstName: 'Jane',
    lastName: 'Doe'
};

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const defaultProps = {
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const renderForm = () =>
    render(
        <AccountContext.Provider value={account}>
            <AccountDetailsForm {...defaultProps} />
        </AccountContext.Provider>
    );

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'account-details-form' }));
    });
};

describe('AccountDetailsForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        (console.error as jest.Mock).mockRestore();
        (console.log as jest.Mock).mockRestore();
    });

    describe('render', () => {
        it('renders the first name, last name, and email fields from context', () => {
            renderForm();

            expect(screen.getByLabelText('First Name')).toHaveValue('Jane');
            expect(screen.getByLabelText('Last Name')).toHaveValue('Doe');
            expect(screen.getByLabelText('Email')).toHaveValue('jane@mayday-command.com');
            expect(screen.getByLabelText('Email')).toBeDisabled();
        });

        it('does not render any alert by default', () => {
            renderForm();

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('submitForm', () => {
        it('calls onFormSubmit and submits the update via axios on success', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({ statusText: 'OK' });

            renderForm();

            await submitForm();

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'patch',
                    url: expect.stringMatching(/\/account\/update$/),
                    data: {
                        firstName: 'Jane',
                        lastName: 'Doe'
                    }
                })
            );
            expect(screen.queryByRole('alert')).toBeNull();

            act(() => {
                jest.advanceTimersByTime(3000);
            });

            jest.useRealTimers();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Update failed'));

            renderForm();

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
        });

        it('shows validation errors and skips the API call when the form data is missing those fields', async () => {
            mockedAxios.mockResolvedValue({ statusText: 'OK' });
            const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

            renderForm();

            await submitForm();

            expect(screen.getByText('Please enter a first name.')).toBeTruthy();
            expect(screen.getByText('Please enter a last name.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();

            formDataGetSpy.mockRestore();
        });
    });
});
