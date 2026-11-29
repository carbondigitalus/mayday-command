import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectoryCreateForm from '@/components/molecules/forms/directory/create.molecule';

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
        <form aria-label='directory-create-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} placeholder={placeholder} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const organization = { id: 'org-1' };

const defaultProps = {
    organization: organization as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function fillAndSubmit(name: string) {
    fireEvent.change(screen.getByLabelText('Name'), {
        target: { value: name }
    });
    fireEvent.submit(screen.getByRole('form', { name: 'directory-create-form' }));
}

describe('DirectoryCreateForm', () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.useRealTimers();
        consoleErrorSpy.mockRestore();
    });

    it('renders the name input and submit button', () => {
        render(<DirectoryCreateForm {...defaultProps} />);

        expect(screen.getByLabelText('Name')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
    });

    it('does not render an alert by default', () => {
        render(<DirectoryCreateForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('calls onFormSubmit and submits successfully with a valid name', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryCreateForm {...defaultProps} />);

        await act(async () => {
            fillAndSubmit('My Directory');
        });

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/${organization.id}`,
            data: { name: 'My Directory' },
            withCredentials: true
        });
        expect(screen.queryByRole('alert')).toBeNull();

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });
    });

    it('uses an undefined organization id when organization is null', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryCreateForm {...defaultProps} organization={null} />);

        await act(async () => {
            fillAndSubmit('My Directory');
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                url: `${process.env.NEXT_PUBLIC_API_URL}/directory/undefined`
            })
        );
    });

    it('shows a validation error and does not call axios when the name is too short', async () => {
        render(<DirectoryCreateForm {...defaultProps} />);

        await act(async () => {
            fillAndSubmit('ab');
        });

        expect(screen.getByText('Name should be at least 3 characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
        expect(mockOnFormSubmit).not.toHaveBeenCalled();
    });

    it('shows a validation error when the name is too long', async () => {
        render(<DirectoryCreateForm {...defaultProps} />);

        await act(async () => {
            fillAndSubmit('a'.repeat(61));
        });

        expect(screen.getByText('Name should be no more than 60 characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('shows a validation error when the name has special characters', async () => {
        render(<DirectoryCreateForm {...defaultProps} />);

        await act(async () => {
            fillAndSubmit('bad$name!');
        });

        expect(screen.getByText('Name should not include special characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('shows a validation error and skips the API call when the form field is absent', async () => {
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<DirectoryCreateForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-create-form' }));
        });

        expect(screen.getByText('Name should be at least 3 characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();

        formDataGetSpy.mockRestore();
    });

    it('shows an error alert and calls onFormResponseReceived when the API call fails', async () => {
        mockedAxios.mockRejectedValue(new Error('Create failed'));

        render(<DirectoryCreateForm {...defaultProps} />);

        await act(async () => {
            fillAndSubmit('My Directory');
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Create failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
