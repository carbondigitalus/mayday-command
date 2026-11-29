import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitSEOForm from '@/components/molecules/forms/nonprofit/seo.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, type }: any) => <button type={type ?? 'button'}>{children}</button>,
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='seo-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({
        label,
        name,
        type,
        placeholder,
        defaultValue,
        errorMessage,
        isInvalid,
        isRequired,
        onValueChange
    }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                placeholder={placeholder}
                defaultValue={defaultValue}
                required={isRequired}
                onChange={(event) => onValueChange?.(event.target.value)}
            />
            {isInvalid && <span>{errorMessage}</span>}
        </div>
    ),
    Textarea: ({ label, name, placeholder, defaultValue }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} placeholder={placeholder} defaultValue={defaultValue} />
        </div>
    )
}));

// jsdom's window.location is a non-configurable own property, so it cannot be
// stubbed/mocked. Redirect assertions instead advance the fake timer past the
// scheduled `location.reload` call and confirm it runs without throwing,
// silencing jsdom's expected "not implemented: navigation" console noise.
const advanceRedirectTimer = (ms: number) => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    act(() => {
        jest.advanceTimersByTime(ms);
    });
    consoleErrorSpy.mockRestore();
};

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const nonprofit = {
    id: 'nonprofit-1',
    slug: 'helping-hands',
    seoMeta: {
        title: 'Helping Hands',
        description: 'We help people in need.',
        googleMapsURL: 'https://maps.google.com/place?q=helping-hands',
        rssFeedURL: ['https://helpinghands.org/blog/rss']
    }
} as any;

const defaultProps = {
    nonprofit,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'seo-form' }));
    });
};

describe('NonProfitSEOForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the SEO fields with the nonprofit values', () => {
        render(<NonProfitSEOForm {...defaultProps} />);

        expect((screen.getByLabelText('Public Slug') as HTMLInputElement).value).toBe('helping-hands');
        expect((screen.getByLabelText('Meta Title (Max Length 48 characters)') as HTMLInputElement).value).toBe(
            'Helping Hands'
        );
        expect(
            (screen.getByLabelText('Meta Description (Max Length 160 characters)') as HTMLTextAreaElement).value
        ).toBe('We help people in need.');
        expect((screen.getByLabelText('Google Maps URL') as HTMLInputElement).value).toBe(
            'https://maps.google.com/place?q=helping-hands'
        );
        expect((screen.getByLabelText('Blog RSS Feed URL') as HTMLInputElement).value).toBe(
            'https://helpinghands.org/blog/rss'
        );
    });

    it('does not render an alert by default', () => {
        render(<NonProfitSEOForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('validates the Google Maps link on submit', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitSEOForm {...defaultProps} />);

        const googleInput = screen.getByLabelText('Google Maps URL');
        fireEvent.change(googleInput, { target: { value: 'not-a-url' } });
        await submitForm();
        expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();

        fireEvent.change(googleInput, {
            target: { value: 'https://maps.google.com/place?q=valid' }
        });
        await submitForm();
        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('treats an empty Google Maps link as valid', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitSEOForm {...defaultProps} />);

        const googleInput = screen.getByLabelText('Google Maps URL');
        fireEvent.change(googleInput, { target: { value: '' } });
        await submitForm();

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('validates the blog RSS link on submit', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitSEOForm {...defaultProps} />);

        const blogInput = screen.getByLabelText('Blog RSS Feed URL');
        fireEvent.change(blogInput, { target: { value: 'not-a-url' } });
        await submitForm();
        expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();

        fireEvent.change(blogInput, {
            target: { value: 'https://example.com/rss' }
        });
        await submitForm();
        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('treats an empty blog RSS link as valid', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitSEOForm {...defaultProps} />);

        const blogInput = screen.getByLabelText('Blog RSS Feed URL');
        fireEvent.change(blogInput, { target: { value: '' } });
        await submitForm();

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('calls onFormSubmit and submits the expected PATCH payload on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitSEOForm {...defaultProps} />);
        await submitForm();

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/${nonprofit.id}/`,
            data: {
                slug: 'helping-hands',
                seoMetaStringify: JSON.stringify({
                    title: 'Helping Hands',
                    description: 'We help people in need.',
                    googleMapsURL: 'https://maps.google.com/place?q=helping-hands',
                    rssFeedURL: ['https://helpinghands.org/blog/rss']
                })
            },
            withCredentials: true
        });

        expect(() => advanceRedirectTimer(1000)).not.toThrow();
    });

    it('sends an empty-string RSS entry when the blog field is cleared', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitSEOForm {...defaultProps} />);
        fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
            target: { value: '' }
        });

        await submitForm();

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    seoMetaStringify: expect.stringContaining('"rssFeedURL":[""]')
                })
            })
        );
    });

    it('sends null title/description/googleMapsURL when the form data has no entries, given a valid slug', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        const formDataGetSpy = jest
            .spyOn(FormData.prototype, 'get')
            .mockImplementation((key: string) => (key === 'slug' ? 'helping-hands' : null));

        render(<NonProfitSEOForm {...defaultProps} />);
        await submitForm();

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: {
                    slug: 'helping-hands',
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

    it('shows a validation error and skips the API call when the slug is blank', async () => {
        render(<NonProfitSEOForm {...defaultProps} nonprofit={{ id: 'nonprofit-2' } as any} />);

        await submitForm();

        expect(screen.getByText('Please enter a public slug.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('does not submit when the Google Maps URL is invalid', async () => {
        render(<NonProfitSEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Google Maps URL'), {
            target: { value: 'not-a-url' }
        });
        await submitForm();

        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('does not submit when the blog RSS URL is invalid', async () => {
        render(<NonProfitSEOForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Blog RSS Feed URL'), {
            target: { value: 'not-a-url' }
        });
        await submitForm();

        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        render(<NonProfitSEOForm {...defaultProps} />);
        await submitForm();

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callback props are omitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitSEOForm nonprofit={nonprofit} onFormResponseReceived={undefined} onFormSubmit={undefined} />);

        await expect(submitForm()).resolves.not.toThrow();
    });
});
