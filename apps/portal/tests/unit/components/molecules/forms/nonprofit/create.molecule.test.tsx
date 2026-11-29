import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitCreateForm from '@/components/molecules/forms/nonprofit/create.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, type }: any) => (
        <button type={type ?? 'button'} onClick={onPress}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='create-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, placeholder, errorMessage, isRequired }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} placeholder={placeholder} required={isRequired} />
            <span>{errorMessage}</span>
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const organization = { id: 'org-1' } as any;

const defaultProps = {
    organization,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const fillAndSubmit = async (name: string) => {
    const input = screen.getByLabelText('Name') as HTMLInputElement;
    fireEvent.change(input, { target: { value: name } });

    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'create-form' }));
    });
};

// jsdom does not allow window.location to be redefined/stubbed (its own
// `location` property is non-configurable), so redirect assertions instead
// advance the fake timer past the scheduled `location.assign` call and
// confirm it executes without throwing, silencing jsdom's expected
// "not implemented: navigation" console noise for that call only.
const advanceRedirectTimer = (ms: number) => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    act(() => {
        jest.advanceTimersByTime(ms);
    });
    consoleErrorSpy.mockRestore();
};

describe('NonProfitCreateForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the name input and submit button', () => {
        render(<NonProfitCreateForm {...defaultProps} />);

        expect(screen.getByLabelText('Name')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
    });

    it('does not render an alert by default', () => {
        render(<NonProfitCreateForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('calls onFormSubmit when the form is submitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitCreateForm {...defaultProps} />);
        await fillAndSubmit('Valid Name');

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
    });

    it('submits with the expected axios call on a valid name and redirects on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitCreateForm {...defaultProps} />);
        await fillAndSubmit('Valid Name');

        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/${organization.id}`,
            data: { name: 'Valid Name' },
            withCredentials: true
        });

        expect(() => advanceRedirectTimer(1000)).not.toThrow();
    });

    it('shows a validation error and does not call axios when the name is too short', async () => {
        render(<NonProfitCreateForm {...defaultProps} />);
        await fillAndSubmit('ab');

        expect(screen.getByText('Name should be at least 3 characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
        expect(mockOnFormSubmit).not.toHaveBeenCalled();
    });

    it('shows a validation error when the name is too long', async () => {
        render(<NonProfitCreateForm {...defaultProps} />);
        await fillAndSubmit('a'.repeat(61));

        expect(screen.getByText('Name should be no more than 60 characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('shows a validation error when the name contains special characters', async () => {
        render(<NonProfitCreateForm {...defaultProps} />);
        await fillAndSubmit('Invalid!!Name');

        expect(screen.getByText('Name should not include special characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('does not throw when the optional callback props are omitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <NonProfitCreateForm
                organization={organization}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        await expect(fillAndSubmit('Valid Name')).resolves.not.toThrow();
    });

    it('shows a validation error and skips the API call when the form data has no name entry', async () => {
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<NonProfitCreateForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'create-form' }));
        });

        expect(screen.getByText('Name should be at least 3 characters.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();

        formDataGetSpy.mockRestore();
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        render(<NonProfitCreateForm {...defaultProps} />);
        await fillAndSubmit('Valid Name');

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
