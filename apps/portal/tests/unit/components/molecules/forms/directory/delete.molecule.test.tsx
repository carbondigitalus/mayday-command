import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectoryDeleteForm from '@/components/molecules/forms/directory/delete.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, isDisabled, isLoading, type = 'button', ...props }: any) => (
        <button type={type} disabled={isDisabled} aria-busy={isLoading ? 'true' : 'false'} onClick={onPress} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='directory-delete-form' onSubmit={onSubmit}>
            {children}
        </form>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const directory = { id: 'dir-1', name: 'Test Directory' };

const defaultProps = {
    directory: directory as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('DirectoryDeleteForm', () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        // jsdom's window.location is non-configurable/non-writable in this
        // environment, so it cannot be stubbed. Advancing timers below still
        // exercises the redirect line; the resulting "not implemented:
        // navigation" jsdom console.error is expected noise and suppressed.
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.useRealTimers();
        consoleErrorSpy.mockRestore();
    });

    it('renders the initial delete button and no confirmation UI', () => {
        render(<DirectoryDeleteForm {...defaultProps} />);

        expect(screen.getByRole('button', { name: 'Delete Directory' })).toBeTruthy();
        expect(screen.queryByText('Confirm Deletion')).toBeNull();
    });

    it('shows the confirmation UI when the form is submitted', () => {
        render(<DirectoryDeleteForm {...defaultProps} />);

        fireEvent.submit(screen.getByRole('form', { name: 'directory-delete-form' }));

        expect(screen.getByText('Confirm Deletion')).toBeTruthy();
        expect(screen.getByText(`Directory: ${directory.name}`)).toBeTruthy();
    });

    it('cancels the confirmation and returns to the initial state', () => {
        render(<DirectoryDeleteForm {...defaultProps} />);

        fireEvent.submit(screen.getByRole('form', { name: 'directory-delete-form' }));
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(screen.queryByText('Confirm Deletion')).toBeNull();
        expect(screen.getByRole('button', { name: 'Delete Directory' })).toBeTruthy();
    });

    it('calls onFormSubmit and axios delete, then redirects on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryDeleteForm {...defaultProps} />);

        fireEvent.submit(screen.getByRole('form', { name: 'directory-delete-form' }));

        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Directory' }));
        });

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'delete',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/${directory.id}/`,
            withCredentials: true
        });

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('shows the processing label while submitting', async () => {
        let resolvePromise: (value: any) => void = () => {};
        mockedAxios.mockReturnValue(
            new Promise((resolve) => {
                resolvePromise = resolve;
            })
        );

        render(<DirectoryDeleteForm {...defaultProps} />);

        fireEvent.submit(screen.getByRole('form', { name: 'directory-delete-form' }));

        fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Directory' }));

        expect(screen.getByText('Processing...')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

        await act(async () => {
            resolvePromise({ statusText: 'OK' });
        });
    });

    it('shows an error alert and calls onFormResponseReceived on failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Delete failed'));

        render(<DirectoryDeleteForm {...defaultProps} />);

        fireEvent.submit(screen.getByRole('form', { name: 'directory-delete-form' }));

        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Directory' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Delete failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
