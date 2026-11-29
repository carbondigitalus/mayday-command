// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessCreateForm from '@/components/molecules/forms/business/create.molecule';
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
        <form aria-label='business-create-form' onSubmit={onSubmit}>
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

const organization: OrganizationDTO = { id: 'org-1' } as OrganizationDTO;

const defaultProps = {
    organization,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function fillAndSubmit(name: string) {
    fireEvent.change(screen.getByLabelText('Name'), {
        target: { value: name }
    });
    fireEvent.submit(screen.getByRole('form', { name: 'business-create-form' }));
}

describe('BusinessCreateForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the name input and submit button', () => {
            render(<BusinessCreateForm {...defaultProps} />);

            expect(screen.getByLabelText('Name')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<BusinessCreateForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('schema validation', () => {
        it('shows an error when the name is too short', async () => {
            render(<BusinessCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('ab');
            });

            expect(screen.getByText('Name should be at least 3 characters.')).toBeTruthy();
            expect(mockOnFormSubmit).not.toHaveBeenCalled();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('shows an error when the name is too long', async () => {
            render(<BusinessCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('a'.repeat(61));
            });

            expect(screen.getByText('Name should be no more than 60 characters.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('shows an error when the name has special characters', async () => {
            render(<BusinessCreateForm {...defaultProps} />);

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

            render(<BusinessCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('Valid Business Name');
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/org-1`,
                data: { name: 'Valid Business Name' },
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

            render(<BusinessCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('Valid Business Name');
            });

            // The real navigation is not implemented in jsdom, so this only
            // verifies the timer callback runs without throwing and that no
            // error state was introduced.
            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(screen.queryByRole('alert')).toBeNull();

            jest.useRealTimers();
        });

        it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Create failed.'));

            render(<BusinessCreateForm {...defaultProps} />);

            await act(async () => {
                fillAndSubmit('Valid Business Name');
            });

            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Create failed.')).toBeTruthy();
            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
        });
    });
});
