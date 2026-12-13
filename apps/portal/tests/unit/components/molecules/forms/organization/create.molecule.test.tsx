// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import OrganizationCreateForm from '@/components/molecules/forms/organization/create.molecule';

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
    Button: ({ children, onPress, isDisabled, type, ...props }: any) => (
        <button type={type ?? 'button'} onClick={onPress} disabled={isDisabled} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='organization-create-form' onSubmit={onSubmit}>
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

function fillAndSubmit(name: string) {
    fireEvent.change(screen.getByLabelText('Name'), {
        target: { value: name }
    });
    fireEvent.submit(screen.getByRole('form', { name: 'organization-create-form' }));
}

describe('OrganizationCreateForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the name input and submit button', () => {
            render(<OrganizationCreateForm {...defaultProps} />);

            expect(screen.getByLabelText('Name')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<OrganizationCreateForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('schema validation', () => {
        it('shows an error when the name is too short', async () => {
            render(<OrganizationCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('ab');
            });

            expect(screen.getByText('Name should be at least 3 characters.')).toBeTruthy();
            expect(mockOnFormSubmit).not.toHaveBeenCalled();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('shows an error when the name is too long', async () => {
            render(<OrganizationCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('a'.repeat(61));
            });

            expect(screen.getByText('Name should be no more than 60 characters.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('shows an error when the name has special characters', async () => {
            render(<OrganizationCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('Bad Name!!');
            });

            expect(screen.getByText('Name should not include special characters.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });
    });

    describe('submitForm', () => {
        it('calls onFormSubmit and axios with the expected data on success', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<OrganizationCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('Valid Org Name');
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization`,
                data: { name: 'Valid Org Name' },
                withCredentials: true
            });
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('schedules a page redirect after a successful create', async () => {
            jest.useFakeTimers();

            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<OrganizationCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('Valid Org Name');
            });

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(screen.queryByRole('alert')).toBeNull();
            expect(Router.push).toHaveBeenCalledWith('/organization');

            jest.useRealTimers();
        });

        it('calls onSuccess instead of the default redirect when provided', async () => {
            jest.useFakeTimers();

            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            const mockOnSuccess = jest.fn();
            render(<OrganizationCreateForm {...defaultProps} onSuccess={mockOnSuccess} />);

            await act(async () => {
                fillAndSubmit('Valid Org Name');
            });

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(mockOnSuccess).toHaveBeenCalledTimes(1);

            jest.useRealTimers();
        });

        it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Create failed.'));

            render(<OrganizationCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('Valid Org Name');
            });

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Create failed.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
        });
    });
});
