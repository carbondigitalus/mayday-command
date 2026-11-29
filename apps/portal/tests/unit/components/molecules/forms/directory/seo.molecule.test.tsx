import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectorySEOForm from '@/components/molecules/forms/directory/seo.molecule';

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
        <form aria-label='directory-seo-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, errorMessage, onValueChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                defaultValue={defaultValue}
                onChange={(e) => onValueChange?.(e.target.value)}
            />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    ),
    Textarea: ({ label, name, defaultValue }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} defaultValue={defaultValue} />
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const directory = {
    id: 'dir-1',
    slug: 'my-directory',
    seoMeta: {
        title: 'My Title',
        description: 'My Description',
        googleMapsURL: 'https://maps.google.com/place?q=1',
        rssFeedURL: ['https://example.com/feed']
    }
};

const defaultProps = {
    directory: directory as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('DirectorySEOForm', () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.useRealTimers();
        consoleErrorSpy.mockRestore();
    });

    it('renders fields with existing directory values', () => {
        render(<DirectorySEOForm {...defaultProps} />);

        expect(screen.getByLabelText('Public Slug')).toHaveValue(directory.slug);
        expect(screen.getByLabelText('Meta Title (Max Length 48 characters)')).toHaveValue(directory.seoMeta.title);
        expect(screen.getByLabelText('Meta Description (Max Length 160 characters)')).toHaveValue(
            directory.seoMeta.description
        );
        expect(screen.getByLabelText('Google Maps URL')).toHaveValue(directory.seoMeta.googleMapsURL);
        expect(screen.getByLabelText('Blog RSS Feed URL')).toHaveValue(directory.seoMeta.rssFeedURL[0]);
    });

    it('does not render an alert by default', () => {
        render(<DirectorySEOForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('treats empty blog and google links as valid', () => {
        render(<DirectorySEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
            target: { value: '' }
        });
        fireEvent.change(screen.getByLabelText('Google Maps URL'), {
            target: { value: '' }
        });

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('validates the blog link on submit', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<DirectorySEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
            target: { value: 'not-a-url' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(screen.getAllByText('Please format link correctly, with no trailing slash.').length).toBeGreaterThan(0);

        fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
            target: { value: 'https://example.com/feed' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('validates the google maps link on submit, requiring a query string', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<DirectorySEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Google Maps URL'), {
            target: { value: 'https://maps.google.com/place' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(screen.getAllByText('Please format link correctly, with no trailing slash.').length).toBeGreaterThan(0);

        fireEvent.change(screen.getByLabelText('Google Maps URL'), {
            target: { value: 'https://maps.google.com/place?q=1' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('does not submit when the blog link is invalid', async () => {
        render(<DirectorySEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
            target: { value: 'bad-link' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(mockOnFormSubmit).not.toHaveBeenCalled();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('does not submit when the google maps link is invalid', async () => {
        render(<DirectorySEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Google Maps URL'), {
            target: { value: 'https://maps.google.com/place' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('submits the form with updated values, wrapping the rss feed url in an array', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectorySEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Public Slug'), {
            target: { value: 'new-slug' }
        });
        fireEvent.change(screen.getByLabelText('Meta Title (Max Length 48 characters)'), {
            target: { value: 'New Title' }
        });
        fireEvent.change(screen.getByLabelText('Meta Description (Max Length 160 characters)'), {
            target: { value: 'New Description' }
        });
        fireEvent.change(screen.getByLabelText('Google Maps URL'), {
            target: { value: 'https://maps.google.com/place?q=2' }
        });
        fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
            target: { value: 'https://example.com/new-feed' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/${directory.id}/`,
            data: {
                slug: 'new-slug',
                seoMetaStringify: JSON.stringify({
                    title: 'New Title',
                    description: 'New Description',
                    googleMapsURL: 'https://maps.google.com/place?q=2',
                    rssFeedURL: ['https://example.com/new-feed']
                })
            },
            withCredentials: true
        });
        expect(screen.queryByRole('alert')).toBeNull();

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });
    });

    it('submits an rss feed array with an empty string when the field is blank, given a valid slug', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectorySEOForm {...defaultProps} directory={{ id: 'dir-2' } as any} />);

        fireEvent.change(screen.getByLabelText('Public Slug'), {
            target: { value: 'my-slug' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    slug: 'my-slug',
                    seoMetaStringify: JSON.stringify({
                        title: null,
                        description: null,
                        googleMapsURL: null,
                        rssFeedURL: ['']
                    })
                })
            })
        );
    });

    it('shows a validation error and skips the API call when the slug is blank', async () => {
        render(<DirectorySEOForm {...defaultProps} directory={{ id: 'dir-2' } as any} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(screen.getByText('Please enter a public slug.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('does not call onFormResponseReceived or onFormSubmit when the callbacks are absent', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <DirectorySEOForm
                directory={{ id: 'dir-2' } as any}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        fireEvent.change(screen.getByLabelText('Public Slug'), {
            target: { value: 'my-slug' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(mockedAxios).toHaveBeenCalled();
    });

    it('falls back to empty strings when the form fields are absent, given a valid slug', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectorySEOForm {...defaultProps} directory={{ id: 'dir-2', slug: 'my-slug' } as any} />);

        const formDataGetSpy = jest
            .spyOn(FormData.prototype, 'get')
            .mockImplementation((key: string) => (key === 'slug' ? 'my-slug' : null));

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: {
                    slug: 'my-slug',
                    seoMetaStringify: JSON.stringify({
                        title: null,
                        description: null,
                        googleMapsURL: null,
                        rssFeedURL: ['']
                    })
                }
            })
        );

        formDataGetSpy.mockRestore();
    });

    it('shows an error alert and calls onFormResponseReceived on failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Update failed'));

        render(<DirectorySEOForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-seo-form' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Update failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
