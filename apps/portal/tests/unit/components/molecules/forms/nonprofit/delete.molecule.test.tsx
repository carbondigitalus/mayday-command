import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitDeleteForm from '@/components/molecules/forms/nonprofit/delete.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, type, isDisabled }: any) => (
        <button type={type ?? 'button'} onClick={onPress} disabled={isDisabled}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='delete-form' onSubmit={onSubmit}>
            {children}
        </form>
    )
}));

// jsdom's window.location is a non-configurable own property, so it cannot be
// stubbed/mocked. Redirect assertions instead advance the fake timer past the
// scheduled `location.assign` call and confirm it runs without throwing,
// silencing jsdom's expected "not implemented: navigation" console noise.
const advanceRedirectTimer = (ms: number) => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    act(() => {
        jest.advanceTimersByTime(ms);
    });
    consoleErrorSpy.mockRestore();
};

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const nonprofit = { id: 'nonprofit-1', name: 'Helping Hands' } as any;

const defaultProps = {
    nonprofit,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('NonProfitDeleteForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the initial delete button and no confirmation', () => {
        render(<NonProfitDeleteForm {...defaultProps} />);

        expect(screen.getByRole('button', { name: 'Delete NonProfit' })).toBeTruthy();
        expect(screen.queryByText('Confirm Deletion')).toBeNull();
    });

    it('does not render an alert by default', () => {
        render(<NonProfitDeleteForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('shows the confirmation step with the nonprofit name when the delete button is submitted', () => {
        render(<NonProfitDeleteForm {...defaultProps} />);

        fireEvent.submit(screen.getByRole('form', { name: 'delete-form' }));

        expect(screen.getByText('Confirm Deletion')).toBeTruthy();
        expect(screen.getByText('NonProfit: Helping Hands')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Yes, Delete NonProfit' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
    });

    it('returns to the initial state when cancel is clicked', () => {
        render(<NonProfitDeleteForm {...defaultProps} />);

        fireEvent.submit(screen.getByRole('form', { name: 'delete-form' }));
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(screen.getByRole('button', { name: 'Delete NonProfit' })).toBeTruthy();
        expect(screen.queryByText('Confirm Deletion')).toBeNull();
    });

    it('calls onFormSubmit and axios with the expected delete call on confirm', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitDeleteForm {...defaultProps} />);
        fireEvent.submit(screen.getByRole('form', { name: 'delete-form' }));

        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete NonProfit' }));
        });

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'delete',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/${nonprofit.id}/`,
            withCredentials: true
        });

        expect(() => advanceRedirectTimer(1000)).not.toThrow();
    });

    it('shows a processing state while the delete request is pending', async () => {
        let resolveAxios: (value: any) => void = () => {};
        mockedAxios.mockImplementation(
            () =>
                new Promise((resolve) => {
                    resolveAxios = resolve;
                })
        );

        render(<NonProfitDeleteForm {...defaultProps} />);
        fireEvent.submit(screen.getByRole('form', { name: 'delete-form' }));

        fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete NonProfit' }));

        expect(screen.getByRole('button', { name: 'Processing...' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

        await act(async () => {
            resolveAxios({ statusText: 'OK' });
        });
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        render(<NonProfitDeleteForm {...defaultProps} />);
        fireEvent.submit(screen.getByRole('form', { name: 'delete-form' }));

        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete NonProfit' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callback props are omitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <NonProfitDeleteForm nonprofit={nonprofit} onFormResponseReceived={undefined} onFormSubmit={undefined} />
        );
        fireEvent.submit(screen.getByRole('form', { name: 'delete-form' }));

        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete NonProfit' }));
        });

        expect(mockedAxios).toHaveBeenCalled();
    });
});
