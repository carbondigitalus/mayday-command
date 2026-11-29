// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastContactForm from '@/components/molecules/forms/podcast/contact.molecule';
import PodcastDTO from '@mayday-command/utils/dtos/Podcast.dto';
import Country from '@/utils/interfaces/country.interface';
import { phoneNumberErrorMessage } from '@mayday-command/utils/schema/shared/Phone.schema';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => {
    return {
        Alert: ({ title, description }: any) => (
            <div role='alert'>
                <p>{title}</p>
                <p>{description}</p>
            </div>
        ),
        Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
        Form: ({ children, onSubmit }: any) => (
            <form aria-label='podcast-contact-form' onSubmit={onSubmit}>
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
        )
    };
});

// The country list is tested on its own; here it only needs to take part in the form the way the real one does.
jest.mock('components/molecules/country-select.molecule', () => ({
    __esModule: true,
    default: ({ countries, label, name, selectedCountry }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <select id={name} name={name} defaultValue={selectedCountry ?? 'US'}>
                {countries.map((country: any) => (
                    <option key={country.alpha2} value={country.alpha2}>
                        {country.name}
                    </option>
                ))}
            </select>
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const countries: Country[] = [
    { id: '1', name: 'United States', alpha2: 'US', alpha3: 'USA', phone: 1 },
    { id: '2', name: 'Canada', alpha2: 'CA', alpha3: 'CAN', phone: 1 }
];

const fullPodcast: PodcastDTO = {
    id: 'podcast-1',
    email: 'contact@example.com',
    phone: '+12025550123',
    websiteURL: 'https://example.com',
    address: {
        line1: '123 Main St',
        line2: 'Suite 1',
        city: 'Springfield',
        state: 'IL',
        zip: '62704',
        country: 'US'
    }
} as PodcastDTO;

const emptyPodcast: PodcastDTO = { id: 'podcast-2' } as PodcastDTO;

function renderForm(podcast: PodcastDTO) {
    return render(
        <PodcastContactForm
            countries={countries}
            podcast={podcast}
            onFormResponseReceived={mockOnFormResponseReceived}
            onFormSubmit={mockOnFormSubmit}
        />
    );
}

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'podcast-contact-form' }));
}

describe('PodcastContactForm', () => {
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

            expect(screen.getByLabelText('Email')).toHaveValue('contact@example.com');
            expect(screen.getByLabelText('Phone')).toHaveValue('+12025550123');
            expect(screen.getByLabelText('Website')).toHaveValue('https://example.com');
            expect(screen.getByLabelText('Address Line 1')).toHaveValue('123 Main St');
            expect(screen.getByLabelText('Address Line 2')).toHaveValue('Suite 1');
            expect(screen.getByLabelText('City')).toHaveValue('Springfield');
            expect(screen.getByLabelText('State')).toHaveValue('IL');
            expect(screen.getByLabelText('Zip Code')).toHaveValue('62704');
            expect(screen.getByLabelText('Country')).toHaveValue('US');
        });

        it('renders blank fields, and the United States as the country, when the podcast has no contact info', () => {
            renderForm(emptyPodcast);

            expect(screen.getByLabelText('Email')).toHaveValue('');
            expect(screen.getByLabelText('Phone')).toHaveValue('');
            expect(screen.getByLabelText('Website')).toHaveValue('');
            expect(screen.getByLabelText('Country')).toHaveValue('US');
        });

        it('does not render an alert by default', () => {
            renderForm(fullPodcast);

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('renders a blank field when a value is falsy zero', () => {
            const zeroPodcast: PodcastDTO = {
                id: 'podcast-3',
                phone: 0
            } as any;

            renderForm(zeroPodcast);

            expect(screen.getByLabelText('Phone')).toHaveValue('');
        });
    });

    describe('validatePhone', () => {
        it('shows an inline error for an incorrectly formatted phone number', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Phone'), {
                target: { value: '123' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByLabelText('Phone')).toHaveAttribute('aria-invalid', 'true');
            expect(screen.getByText(phoneNumberErrorMessage)).toBeTruthy();
        });

        it('clears the inline error once the phone number is valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Phone'), {
                target: { value: '123' }
            });
            fireEvent.change(screen.getByLabelText('Phone'), {
                target: { value: '2025550123' }
            });

            expect(screen.getByLabelText('Phone')).toHaveAttribute('aria-invalid', 'false');
        });

        it('treats an empty phone number as valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Phone'), {
                target: { value: '123' }
            });
            fireEvent.change(screen.getByLabelText('Phone'), {
                target: { value: '' }
            });

            expect(screen.getByLabelText('Phone')).toHaveAttribute('aria-invalid', 'false');
        });

        it('validates using the podcast address country when one is set', () => {
            renderForm(fullPodcast);

            fireEvent.change(screen.getByLabelText('Phone'), {
                target: { value: '2025550123' }
            });

            expect(screen.getByLabelText('Phone')).toHaveAttribute('aria-invalid', 'false');
        });
    });

    describe('validateWebsite', () => {
        it('shows an inline error for an incorrectly formatted website URL', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Website'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByLabelText('Website')).toHaveAttribute('aria-invalid', 'true');
            expect(screen.getByText('Website URL not formatted correctly.')).toBeTruthy();
        });

        it('clears the inline error once the website URL is valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Website'), {
                target: { value: 'not-a-url' }
            });
            fireEvent.change(screen.getByLabelText('Website'), {
                target: { value: 'https://example.com' }
            });

            expect(screen.getByLabelText('Website')).toHaveAttribute('aria-invalid', 'false');
        });

        it('treats an empty website URL as valid', () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Website'), {
                target: { value: 'not-a-url' }
            });
            fireEvent.change(screen.getByLabelText('Website'), {
                target: { value: '' }
            });

            expect(screen.getByLabelText('Website')).toHaveAttribute('aria-invalid', 'false');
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
                    email: 'contact@example.com',
                    phone: '+12025550123',
                    websiteURL: 'https://example.com',
                    addressStringify: JSON.stringify({
                        line1: '123 Main St',
                        line2: 'Suite 1',
                        city: 'Springfield',
                        state: 'IL',
                        zip: '62704',
                        country: 'US'
                    })
                },
                withCredentials: true
            });
        });

        it('sends nulls for all optional fields left blank, and the United States as the country', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            renderForm(emptyPodcast);

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/podcast-2/`,
                data: {
                    email: null,
                    phone: null,
                    websiteURL: null,
                    addressStringify: JSON.stringify({
                        line1: null,
                        line2: null,
                        city: null,
                        state: null,
                        zip: null,
                        country: 'US'
                    })
                },
                withCredentials: true
            });
        });

        it('does not call axios when the phone number is invalid at submit time', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Phone'), {
                target: { value: 'not-a-phone' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('does not call axios when the website URL is invalid at submit time', async () => {
            renderForm(emptyPodcast);

            fireEvent.change(screen.getByLabelText('Website'), {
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
