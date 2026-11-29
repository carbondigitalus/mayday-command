import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectoryDetailsForm from '@/components/molecules/forms/directory/details.molecule';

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
        <form aria-label='directory-details-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} defaultValue={defaultValue} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    ),
    Textarea: ({ label, name, defaultValue, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} defaultValue={defaultValue} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const directory = {
    id: 'dir-1',
    name: 'My Directory',
    description: 'A description'
};

const defaultProps = {
    directory: directory as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('DirectoryDetailsForm', () => {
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

    it('renders the name and description fields with existing values', () => {
        render(<DirectoryDetailsForm {...defaultProps} />);

        expect(screen.getByLabelText('Name')).toHaveValue(directory.name);
        expect(screen.getByLabelText('Description')).toHaveValue(directory.description);
    });

    it('does not render an alert by default', () => {
        render(<DirectoryDetailsForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('calls onFormSubmit and axios patch with updated values on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryDetailsForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Name'), {
            target: { value: 'Updated Name' }
        });
        fireEvent.change(screen.getByLabelText('Description'), {
            target: { value: 'Updated description' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-details-form' }));
        });

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/${directory.id}/`,
            data: {
                name: 'Updated Name',
                description: 'Updated description'
            },
            withCredentials: true
        });
        expect(screen.queryByRole('alert')).toBeNull();

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });
    });

    it('submits null for description when it is empty, given a valid name', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryDetailsForm {...defaultProps} directory={{ id: 'dir-1', name: 'My Directory' } as any} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-details-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: { name: 'My Directory', description: null }
            })
        );
    });

    it('shows a validation error and skips the API call when the name is blank', async () => {
        render(<DirectoryDetailsForm {...defaultProps} directory={{ id: 'dir-1' } as any} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-details-form' }));
        });

        expect(screen.getByText('Please enter a directory name.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('shows an error alert and calls onFormResponseReceived on failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Update failed'));

        render(<DirectoryDetailsForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-details-form' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Update failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
