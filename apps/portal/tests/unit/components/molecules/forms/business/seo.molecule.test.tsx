// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessSEOForm from '@/components/molecules/forms/business/seo.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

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
        <form aria-label='business-seo-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, defaultValue, errorMessage, isInvalid, onValueChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                placeholder={placeholder}
                defaultValue={defaultValue}
                onChange={(event) => onValueChange?.(event.target.value)}
            />
            {isInvalid && errorMessage && <span>{errorMessage}</span>}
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

const business: BusinessDTO = {
    id: 'business-1',
    slug: 'my-business',
    seoMeta: {
        title: 'Old Title',
        description: 'Old description.',
        googleMapsURL: 'https://maps.google.com/old',
        rssFeedURL: ['https://old.example.com/rss']
    }
} as unknown as BusinessDTO;

const defaultProps = {
    business,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'business-seo-form' }));
}

describe('BusinessSEOForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the existing business SEO values', () => {
            render(<BusinessSEOForm {...defaultProps} />);

            expect(screen.getByLabelText('Public Slug')).toHaveValue('my-business');
            expect(screen.getByLabelText('Meta Title (Max Length 48 characters)')).toHaveValue('Old Title');
            expect(screen.getByLabelText('Meta Description (Max Length 160 characters)')).toHaveValue(
                'Old description.'
            );
            expect(screen.getByLabelText('Google Maps URL')).toHaveValue('https://maps.google.com/old');
            expect(screen.getByLabelText('Blog RSS Feed URL')).toHaveValue('https://old.example.com/rss');
        });

        it('does not render an alert by default', () => {
            render(<BusinessSEOForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('schema validation: blog link', () => {
        it('marks an invalid blog link as invalid on submit', async () => {
            render(<BusinessSEOForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();
        });

        it('shows no blog link error for a valid URL on submit', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessSEOForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'https://example.com/feed' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
        });

        it('treats an empty blog link as valid', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessSEOForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: '' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
        });
    });

    describe('schema validation: Google Maps link', () => {
        it('always treats a non-empty Google Maps URL as valid (known no-op)', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessSEOForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalled();
        });

        it('treats an empty Google Maps URL as valid', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessSEOForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Google Maps URL'), {
                target: { value: '' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalled();
        });
    });

    describe('submitForm', () => {
        it('does not call axios when the blog link is invalid', async () => {
            render(<BusinessSEOForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).not.toHaveBeenCalled();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('calls axios with the assembled data on a valid submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessSEOForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Meta Title (Max Length 48 characters)'), {
                target: { value: 'New Title' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-1/`,
                data: {
                    slug: 'my-business',
                    seoMetaStringify: JSON.stringify({
                        title: 'New Title',
                        description: 'Old description.',
                        googleMapsURL: 'https://maps.google.com/old',
                        rssFeedURL: ['https://old.example.com/rss']
                    })
                },
                withCredentials: true
            });
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('sends an empty rssFeedURL entry and null fields for everything but the required slug', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            const emptyBusiness: BusinessDTO = {
                id: 'business-2'
            } as BusinessDTO;

            render(<BusinessSEOForm {...defaultProps} business={emptyBusiness} />);

            fireEvent.change(screen.getByLabelText('Public Slug'), {
                target: { value: 'my-slug' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-2/`,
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

        it('shows a validation error and skips the API call when the slug is blank', async () => {
            const emptyBusiness: BusinessDTO = {
                id: 'business-2'
            } as BusinessDTO;

            render(<BusinessSEOForm {...defaultProps} business={emptyBusiness} />);

            await act(async () => {
                submitForm();
            });

            expect(screen.getByText('Please enter a public slug.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('schedules a page reload after a successful update', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessSEOForm {...defaultProps} />);

            await act(async () => {
                submitForm();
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

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Update failed.'));

            render(<BusinessSEOForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
