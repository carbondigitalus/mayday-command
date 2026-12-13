// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PasswordForgotForm from '../../../../../../src/components/molecules/forms/password/forgot.molecule';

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
        <form aria-label='password-forgot-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input aria-label={label} id={name} name={name} type={type} placeholder={placeholder} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const defaultProps = {
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'password-forgot-form' }));
    });
};

describe('PasswordForgotForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the email input and submit button', () => {
            render(<PasswordForgotForm {...defaultProps} />);

            expect(screen.getByLabelText('Email')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
        });

        it('does not render any alert by default', () => {
            render(<PasswordForgotForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    const fillValidEmail = () => {
        fireEvent.change(screen.getByLabelText('Email'), {
            target: { value: 'jane@example.test' }
        });
    };

    describe('submitForm', () => {
        it('calls onFormSubmit when the form is submitted', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<PasswordForgotForm {...defaultProps} />);
            fillValidEmail();

            await submitForm();

            expect(mockOnFormSubmit).toHaveBeenCalled();
        });

        it('sends the email lowercased however it was typed', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<PasswordForgotForm {...defaultProps} />);
            fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'Jane.Doe@Example.Test' } });

            await submitForm();

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ email: 'jane.doe@example.test' }) })
            );
        });

        it("shows the API's confirmation and calls onFormResponseReceived on success", async () => {
            mockedAxios.mockResolvedValue({
                data: { data: { message: 'If an account exists for that email, please check your inbox.' } }
            } as any);

            render(<PasswordForgotForm {...defaultProps} />);
            fillValidEmail();

            await submitForm();

            expect(screen.getByText('Check Your Email')).toBeTruthy();
            expect(screen.getByText('If an account exists for that email, please check your inbox.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('falls back to a default confirmation when the API sends no message', async () => {
            mockedAxios.mockResolvedValue({} as any);

            render(<PasswordForgotForm {...defaultProps} />);
            fillValidEmail();

            await submitForm();

            expect(screen.getByText('Check Your Email')).toBeTruthy();
            expect(
                screen.getByText('If an account exists for that email, please check your inbox for instructions.')
            ).toBeTruthy();
        });

        it('replaces an earlier error with the confirmation on a later success', async () => {
            mockedAxios.mockRejectedValueOnce(new Error('Network Error')).mockResolvedValueOnce({} as any);

            render(<PasswordForgotForm {...defaultProps} />);
            fillValidEmail();

            await submitForm();
            expect(screen.getByText('Error Received')).toBeTruthy();

            await submitForm();
            expect(screen.queryByText('Error Received')).toBeNull();
            expect(screen.getByText('Check Your Email')).toBeTruthy();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'email must be an email' } }
            });

            render(<PasswordForgotForm {...defaultProps} />);
            fillValidEmail();

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('email must be an email')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows a fallback error alert on a network failure with no HTTP response', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));

            render(<PasswordForgotForm {...defaultProps} />);
            fillValidEmail();

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Network Error')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows the default error alert when the rejection carries no response or message', async () => {
            mockedAxios.mockRejectedValue({});

            render(<PasswordForgotForm {...defaultProps} />);
            fillValidEmail();

            await submitForm();

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Something went wrong.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalled();
        });

        it('shows a validation error and skips the API call when the form data is missing that field', async () => {
            const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

            render(<PasswordForgotForm {...defaultProps} />);

            await submitForm();

            expect(screen.getByText('Please enter a valid email.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();

            formDataGetSpy.mockRestore();
        });
    });
});
