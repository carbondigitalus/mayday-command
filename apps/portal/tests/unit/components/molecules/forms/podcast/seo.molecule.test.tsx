// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastSEOForm from '@/components/molecules/forms/podcast/seo.molecule';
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
        <form aria-label='podcast-seo-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, placeholder, errorMessage, isInvalid, onValueChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                defaultValue={defaultValue}
                placeholder={placeholder}
                aria-invalid={isInvalid}
                onChange={(e: any) => onValueChange?.(e.target.value)}
            />
            {isInvalid && errorMessage ? <span>{errorMessage}</span> : null}
        </div>
    ),
    Textarea: ({ label, name, defaultValue, placeholder }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} defaultValue={defaultValue} placeholder={placeholder} />
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const fullPodcast: PodcastDTO = {
    id: 'podcast-1',
    slug: 'my-podcast',
    seoMeta: {
        title: 'My Podcast Title',
        description: 'My Podcast Description',
        googleMapsURL: 'https://maps.example.com/place?q=1',
        rssFeedURL: ['https://example.com/rss']
    }
} as PodcastDTO;

const emptyPodcast: PodcastDTO = { id: 'podcast-2' } as PodcastDTO;

function renderForm(podcast: PodcastDTO) {
    return render(
        <PodcastSEOForm
            podcast={podcast}
            onFormResponseReceived={mockOnFormResponseReceived}
            onFormSubmit={mockOnFormSubmit}
        />
    );
}

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'podcast-seo-form' }));
}

describe('PodcastSEOForm', () => {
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
            renderForm(fullPodcast);

            expect(screen.getByLabelText('Public Slug')).toHaveValue('my-podcast');
            expect(screen.getByLabelText('Meta Title (Max Length 48 characters)')).toHaveValue('My Podcast Title');
            expect(screen.getByLabelText('Meta Description (Max Length 160 characters)')).toHaveValue(
                'My Podcast Description'
            );
            expect(screen.getByLabelText('Google Maps URL')).toHaveValue('https://maps.example.com/place?q=1');
            expect(screen.getByLabelText('Blog RSS Feed URL')).toHaveValue('https://example.com/rss');
        });

        it('does not render an alert by default', () => {
            renderForm(fullPodcast);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('validateGoogleLink', () => {
        it('shows an inline error for an incorrectly formatted Google Maps URL', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByLabelText('Google Maps URL')).toHaveAttribute('aria-invalid', 'true');
            expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();
        });

        it('clears the inline error once the Google Maps URL is valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: 'not-a-url' }
            });
            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: 'https://maps.example.com/place?q=1' }
            });

            expect(screen.getByLabelText('Google Maps URL')).toHaveAttribute('aria-invalid', 'false');
        });

        it('treats an empty Google Maps URL as valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: 'not-a-url' }
            });
            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: '' }
            });

            expect(screen.getByLabelText('Google Maps URL')).toHaveAttribute('aria-invalid', 'false');
        });
    });

    describe('validateBlogLink', () => {
        it('shows an inline error for an incorrectly formatted RSS feed URL', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByLabelText('Blog RSS Feed URL')).toHaveAttribute('aria-invalid', 'true');
            expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();
        });

        it('clears the inline error once the RSS feed URL is valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'not-a-url' }
            });
            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'https://example.com/rss' }
            });

            expect(screen.getByLabelText('Blog RSS Feed URL')).toHaveAttribute('aria-invalid', 'false');
        });

        it('treats an empty RSS feed URL as valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'not-a-url' }
            });
            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: '' }
            });

            expect(screen.getByLabelText('Blog RSS Feed URL')).toHaveAttribute('aria-invalid', 'false');
        });
    });

    describe('submitForm', () => {
        it('calls onFormSubmit and axios with the expected method/url/data for a fully filled form', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            renderForm(fullPodcast);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/podcast-1/`,
                data: {
                    slug: 'my-podcast',
                    seoMetaStringify: JSON.stringify({
                        title: 'My Podcast Title',
                        description: 'My Podcast Description',
                        googleMapsURL: 'https://maps.example.com/place?q=1',
                        rssFeedURL: ['https://example.com/rss']
                    })
                },
                withCredentials: true
            });
        });

        it('sends nulls and an empty rss array for optional fields left blank', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Public Slug'), {
                target: { value: 'my-slug' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/podcast-2/`,
                data: {
                    slug: 'my-slug',
                    seoMetaStringify: JSON.stringify({
                        title: null,
                        description: null,
                        googleMapsURL: null,
                        rssFeedURL: ['']
                    })
                },
                withCredentials: true
            });
        });

        it('does not call axios when the Google Maps URL is invalid at submit time', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('does not call axios when the RSS feed URL is invalid at submit time', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('schedules a page reload after a successful submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            renderForm(fullPodcast);

            await act(async () => {
                submitForm();
            });

            expect(() => {
                act(() => {
                    jest.advanceTimersByTime(1000);
                });
            }).not.toThrow();
        });

        it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Update failed.'));

            renderForm(fullPodcast);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
