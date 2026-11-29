import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import ExchangeDeleteVendorForm from '@/components/molecules/forms/exchange/delete-vendor.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, isLoading, ...props }: any) => (
        <button aria-busy={isLoading} onClick={onPress} {...props}>
            {children}
        </button>
    )
}));

const account: any = {
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@mayday-command.com'
};

describe('ExchangeDeleteVendorForm', () => {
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
        it('renders the delete vendor account button', () => {
            render(<ExchangeDeleteVendorForm account={account} shopURL='https://shop.veterandb.com/jane' />);

            expect(screen.getByRole('button', { name: 'Delete Vendor Account' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<ExchangeDeleteVendorForm account={account} shopURL='https://shop.veterandb.com/jane' />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('submitUpdate', () => {
        it('calls axios with the account and shop details on click', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({ statusText: 'OK' });

            render(<ExchangeDeleteVendorForm account={account} shopURL='https://shop.veterandb.com/jane' />);

            await act(async () => {
                fireEvent.click(
                    screen.getByRole('button', {
                        name: 'Delete Vendor Account'
                    })
                );
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'delete',
                    url: expect.stringContaining('/exchange/vendor/request-delete'),
                    data: {
                        firstName: 'Jane',
                        lastName: 'Doe',
                        email: 'jane@mayday-command.com',
                        storeURL: 'https://shop.veterandb.com/jane'
                    }
                })
            );

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            jest.useRealTimers();
        });

        it('sets the button text to Processing', async () => {
            mockedAxios.mockResolvedValue({ statusText: 'OK' });

            render(<ExchangeDeleteVendorForm account={account} shopURL='https://shop.veterandb.com/jane' />);

            const button = screen.getByRole('button', {
                name: 'Delete Vendor Account'
            });

            await act(async () => {
                fireEvent.click(button);
            });

            expect(button.textContent).toBe('Processing...');
        });

        it('shows the error alert when the delete call fails', async () => {
            mockedAxios.mockRejectedValue(new Error('Delete failed'));

            render(<ExchangeDeleteVendorForm account={account} shopURL='https://shop.veterandb.com/jane' />);

            await act(async () => {
                fireEvent.click(
                    screen.getByRole('button', {
                        name: 'Delete Vendor Account'
                    })
                );
            });

            expect(mockedAxios).toHaveBeenCalled();
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Delete failed')).toBeTruthy();
        });
    });
});
