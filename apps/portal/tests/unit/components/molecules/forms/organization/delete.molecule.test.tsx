// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import OrganizationDeleteForm from '@/components/molecules/forms/organization/delete.molecule';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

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
        <form aria-label='organization-delete-form' onSubmit={onSubmit}>
            {children}
        </form>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const organization: OrganizationDTO = {
    id: 'org-1',
    name: 'My Organization'
} as OrganizationDTO;

const defaultProps = {
    organization,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('OrganizationDeleteForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the initial delete button', () => {
            render(<OrganizationDeleteForm {...defaultProps} />);

            expect(screen.getByRole('button', { name: 'Delete Organization' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<OrganizationDeleteForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('confirmation flow', () => {
        it('shows the confirmation panel when the delete button is clicked', () => {
            render(<OrganizationDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'organization-delete-form' }));

            expect(screen.getByText('Confirm Deletion')).toBeTruthy();
            expect(screen.getByText(/My Organization/)).toBeTruthy();
        });

        it('returns to the initial state when cancel is clicked', () => {
            render(<OrganizationDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'organization-delete-form' }));
            fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

            expect(screen.getByRole('button', { name: 'Delete Organization' })).toBeTruthy();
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

            render(<OrganizationDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'organization-delete-form' }));

            await act(async () => {
                fireEvent.click(
                    screen.getByRole('button', {
                        name: 'Yes, Delete Organization'
                    })
                );
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'delete',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization/org-1`,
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

            render(<OrganizationDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'organization-delete-form' }));

            fireEvent.click(
                screen.getByRole('button', {
                    name: 'Yes, Delete Organization'
                })
            );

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

            render(<OrganizationDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'organization-delete-form' }));

            await act(async () => {
                fireEvent.click(
                    screen.getByRole('button', {
                        name: 'Yes, Delete Organization'
                    })
                );
            });

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(screen.queryByRole('alert')).toBeNull();
            expect(Router.push).toHaveBeenCalledWith('/organization');
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Delete failed.'));

            render(<OrganizationDeleteForm {...defaultProps} />);

            fireEvent.submit(screen.getByRole('form', { name: 'organization-delete-form' }));

            await act(async () => {
                fireEvent.click(
                    screen.getByRole('button', {
                        name: 'Yes, Delete Organization'
                    })
                );
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Delete failed.')).toBeTruthy();
        });
    });
});
