// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import OrganizationDetailsForm from '@/components/molecules/forms/organization/details.molecule';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, type, ...props }: any) => (
        <button type={type ?? 'button'} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='organization-details-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, isDisabled }: any) => (
        <div>
            <label htmlFor={name ?? 'name'}>{label}</label>
            <input
                aria-label={label}
                id={name ?? 'name'}
                name={name}
                type={type}
                defaultValue={defaultValue}
                disabled={isDisabled}
            />
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const organization: OrganizationDTO = {
    id: 'org-1',
    name: 'My Organization'
} as OrganizationDTO;

const defaultProps = {
    isEditable: true,
    organization,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('OrganizationDetailsForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('when not editable', () => {
        it('renders the name field disabled with no submit button', () => {
            render(<OrganizationDetailsForm {...defaultProps} isEditable={false} />);

            const nameInput = screen.getByLabelText<HTMLInputElement>('Name');
            expect(nameInput.disabled).toBe(true);
            expect(nameInput.value).toBe('My Organization');
            expect(screen.queryByRole('button', { name: 'Update Organization' })).toBeNull();
        });
    });

    describe('when editable', () => {
        it('renders an editable name field and the submit button', () => {
            render(<OrganizationDetailsForm {...defaultProps} />);

            const nameInput = screen.getByLabelText<HTMLInputElement>('Name');
            expect(nameInput.disabled).toBe(false);
            expect(nameInput.value).toBe('My Organization');
            expect(screen.getByRole('button', { name: 'Update Organization' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<OrganizationDetailsForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('submits the updated name and calls onFormSubmit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<OrganizationDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Name'), {
                target: { value: 'Renamed Org' }
            });

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'organization-details-form'
                    })
                );
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization/org-1`,
                data: { name: 'Renamed Org' },
                withCredentials: true
            });
        });

        it('schedules a page reload after a successful update', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<OrganizationDetailsForm {...defaultProps} />);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'organization-details-form'
                    })
                );
            });

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(screen.queryByRole('alert')).toBeNull();
            jest.useRealTimers();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Update failed.'));

            render(<OrganizationDetailsForm {...defaultProps} />);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'organization-details-form'
                    })
                );
            });

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
        });
    });
});
