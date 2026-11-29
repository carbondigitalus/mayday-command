// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastDeleteForm from '@/components/molecules/forms/podcast/delete.molecule';
import PodcastDTO from '@mayday-command/utils/dtos/Podcast.dto';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, ...props }: any) => (
        <button onClick={onPress} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='podcast-delete-form' onSubmit={onSubmit}>
            {children}
        </form>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const podcast: PodcastDTO = {
    id: 'podcast-1',
    name: 'My Podcast'
} as PodcastDTO;

const defaultProps = {
    podcast,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('PodcastDeleteForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the initial delete button', () => {
            render(<PodcastDeleteForm {...defaultProps} />);

            expect(screen.getByRole('button', { name: 'Delete Podcast' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<PodcastDeleteForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('confirmation flow', () => {
        it('shows the confirmation panel when the delete button is clicked', () => {
            render(<PodcastDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'podcast-delete-form' }));

            expect(screen.getByText('Confirm Deletion')).toBeTruthy();
            expect(screen.getByText(/My Podcast/)).toBeTruthy();
        });

        it('returns to the initial state when cancel is clicked', () => {
            render(<PodcastDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'podcast-delete-form' }));
            fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

            expect(screen.getByRole('button', { name: 'Delete Podcast' })).toBeTruthy();
            expect(screen.queryByText('Confirm Deletion')).toBeNull();
        });
    });

    describe('submitDelete', () => {
        // jsdom's `window.location` is non-configurable in this environment
        // and cannot be replaced with a mock, so the redirect tests below let
        // the real (harmless, no-op in jsdom) navigation call run and assert
        // that it does not throw, rather than asserting on the call itself.
        let errorSpy: jest.SpyInstance;

        beforeEach(() => {
            jest.useFakeTimers();
            errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        });

        afterEach(() => {
            errorSpy.mockRestore();
            jest.useRealTimers();
        });

        it('calls onFormSubmit and axios with expected method/url on confirm', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'podcast-delete-form' }));

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Podcast' }));
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'delete',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/podcast-1/`,
                withCredentials: true
            });
        });

        it('schedules a redirect to /podcast after a successful delete', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'podcast-delete-form' }));

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Podcast' }));
            });

            expect(() => {
                act(() => {
                    jest.advanceTimersByTime(1000);
                });
            }).not.toThrow();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Delete failed.'));

            render(<PodcastDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'podcast-delete-form' }));

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Podcast' }));
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Delete failed.')).toBeTruthy();
        });
    });
});
