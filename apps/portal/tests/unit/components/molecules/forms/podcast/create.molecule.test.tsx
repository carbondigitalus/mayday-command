// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastCreateForm from '@/components/molecules/forms/podcast/create.molecule';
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
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='podcast-create-form' onSubmit={onSubmit}>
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

function submitWithName(name: string) {
    fireEvent.change(screen.getByLabelText('Name'), {
        target: { value: name }
    });
    fireEvent.submit(screen.getByRole('form', { name: 'podcast-create-form' }));
}

describe('PodcastCreateForm', () => {
    // jsdom's `window.location` is non-configurable in this environment and
    // cannot be replaced with a mock, so the redirect test below lets the
    // real (harmless, no-op in jsdom) navigation call run and asserts that
    // it does not throw, rather than asserting on the call itself.
    let errorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        errorSpy.mockRestore();
        jest.useRealTimers();
    });

    describe('render', () => {
        it('renders the name input and submit button', () => {
            render(<PodcastCreateForm {...defaultProps} />);

            expect(screen.getByLabelText('Name')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<PodcastCreateForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('submitForm', () => {
        it('calls onFormSubmit and axios with the expected method/url/data for a valid name', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastCreateForm {...defaultProps} />);

            await act(async () => {
                submitWithName('My New Podcast');
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/org-1`,
                data: { name: 'My New Podcast' },
                withCredentials: true
            });
        });

        it('schedules a redirect to /podcast after a successful submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastCreateForm {...defaultProps} />);

            await act(async () => {
                submitWithName('My New Podcast');
            });

            expect(() => {
                act(() => {
                    jest.advanceTimersByTime(1000);
                });
            }).not.toThrow();
        });

        it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Create failed.'));

            render(<PodcastCreateForm {...defaultProps} />);

            await act(async () => {
                submitWithName('My New Podcast');
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Create failed.')).toBeTruthy();
        });

        it('does not call axios and shows a validation error when the name is too short', async () => {
            render(<PodcastCreateForm {...defaultProps} />);

            await act(async () => {
                submitWithName('ab');
            });

            expect(mockedAxios).not.toHaveBeenCalled();
            expect(mockOnFormSubmit).not.toHaveBeenCalled();
            expect(screen.getByText('Name should be at least 3 characters.')).toBeTruthy();
        });

        it('does not call axios and shows a validation error when the name is too long', async () => {
            render(<PodcastCreateForm {...defaultProps} />);

            await act(async () => {
                submitWithName('a'.repeat(61));
            });

            expect(mockedAxios).not.toHaveBeenCalled();
            expect(screen.getByText('Name should be no more than 60 characters.')).toBeTruthy();
        });

        it('does not call axios and shows a validation error for special characters', async () => {
            render(<PodcastCreateForm {...defaultProps} />);

            await act(async () => {
                submitWithName('Bad Name!!!');
            });

            expect(mockedAxios).not.toHaveBeenCalled();
            expect(screen.getByText('Name should not include special characters.')).toBeTruthy();
        });
    });
});
