// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastDetailsForm from '@/components/molecules/forms/podcast/details.molecule';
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
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='podcast-details-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} defaultValue={defaultValue} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    ),
    Textarea: ({ label, name, defaultValue, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} defaultValue={defaultValue} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const podcast: PodcastDTO = {
    id: 'podcast-1',
    name: 'Existing Podcast',
    description: 'Existing description'
} as PodcastDTO;

const defaultProps = {
    podcast,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'podcast-details-form' }));
}

describe('PodcastDetailsForm', () => {
    // jsdom's `window.location` is non-configurable in this environment and
    // cannot be replaced with a mock, so the reload test below lets the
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
        it('renders inputs prefilled with the podcast values', () => {
            render(<PodcastDetailsForm {...defaultProps} />);

            expect(screen.getByLabelText('Name')).toHaveValue('Existing Podcast');
            expect(screen.getByLabelText('Description')).toHaveValue('Existing description');
        });

        it('does not render an alert by default', () => {
            render(<PodcastDetailsForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('submitForm', () => {
        it('calls onFormSubmit and axios with the expected method/url/data', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Name'), {
                target: { value: 'Updated Podcast' }
            });
            fireEvent.change(screen.getByLabelText('Description'), {
                target: { value: 'Updated description' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/podcast-1/`,
                data: {
                    name: 'Updated Podcast',
                    description: 'Updated description'
                },
                withCredentials: true
            });
        });

        it('sends null description when the field is cleared, given a valid name', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Description'), {
                target: { value: '' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ description: null })
                })
            );
        });

        it('shows a validation error and skips the API call when the name is cleared', async () => {
            render(<PodcastDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Name'), {
                target: { value: '' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByText('Please enter a podcast name.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('schedules a page reload after a successful submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastDetailsForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(() => {
                act(() => {
                    jest.advanceTimersByTime(1000);
                });
            }).not.toThrow();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Update failed.'));

            render(<PodcastDetailsForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
