// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessDeleteForm from '@/components/molecules/forms/business/delete.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, isDisabled, type, ...props }: any) => {
        // `isLoading` is a HeroUI-only prop; keep it off the native <button>
        const domProps = { ...props };
        delete domProps.isLoading;

        return (
            <button type={type ?? 'button'} onClick={onPress} disabled={isDisabled} {...domProps}>
                {children}
            </button>
        );
    },
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='business-delete-form' onSubmit={onSubmit}>
            {children}
        </form>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const business: BusinessDTO = {
    id: 'business-1',
    name: 'My Business'
} as BusinessDTO;

const defaultProps = {
    business,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('BusinessDeleteForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the initial delete button', () => {
            render(<BusinessDeleteForm {...defaultProps} />);

            expect(screen.getByRole('button', { name: 'Delete Business' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<BusinessDeleteForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('confirmation flow', () => {
        it('shows the confirmation panel when the delete button is clicked', () => {
            render(<BusinessDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'business-delete-form' }));

            expect(screen.getByText('Confirm Deletion')).toBeTruthy();
            expect(screen.getByText(/My Business/)).toBeTruthy();
        });

        it('returns to the initial state when cancel is clicked', () => {
            render(<BusinessDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'business-delete-form' }));
            fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

            expect(screen.getByRole('button', { name: 'Delete Business' })).toBeTruthy();
            expect(screen.queryByText('Confirm Deletion')).toBeNull();
        });
    });

    describe('submitDelete', () => {
        beforeEach(() => {
            jest.useFakeTimers();
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        it('calls onFormSubmit and axios with expected method/url on confirm', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'business-delete-form' }));

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Business' }));
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'delete',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-1/`,
                withCredentials: true
            });
        });

        it('shows the Processing label and disables buttons while submitting', async () => {
            let resolveAxios: (value: any) => void = () => {};
            mockedAxios.mockReturnValue(
                new Promise((resolve) => {
                    resolveAxios = resolve;
                })
            );

            render(<BusinessDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'business-delete-form' }));

            fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Business' }));

            expect(screen.getByText('Processing...')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

            await act(async () => {
                resolveAxios({ data: {}, statusText: 'OK' });
            });
        });

        it('schedules a page redirect after a successful delete', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'business-delete-form' }));

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Business' }));
            });

            // The real navigation is not implemented in jsdom, so this only
            // verifies the timer callback runs without throwing and that no
            // error state was introduced.
            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Delete failed.'));

            render(<BusinessDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'business-delete-form' }));

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete Business' }));
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Delete failed.')).toBeTruthy();
        });
    });
});
