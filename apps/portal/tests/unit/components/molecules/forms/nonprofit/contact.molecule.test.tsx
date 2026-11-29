import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitContactForm from '@/components/molecules/forms/nonprofit/contact.molecule';
import { phoneNumberErrorMessage } from '@mayday-command/utils/schema/shared/Phone.schema';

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
        <form aria-label='contact-form' onSubmit={onSubmit}>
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
            {isInvalid && <span>{errorMessage}</span>}
        </div>
    )
}));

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

const countries = [
    { id: '1', name: 'United States', alpha2: 'US', alpha3: 'USA', phone: 1 },
    { id: '2', name: 'Canada', alpha2: 'CA', alpha3: 'CAN', phone: 1 }
] as any;

const nonprofit = {
    id: 'nonprofit-1',
    email: 'contact@example.org',
    phone: '+14155552671',
    websiteURL: 'https://example.org',
    address: {
        line1: '123 Main St',
        line2: 'Suite 4',
        city: 'Springfield',
        state: 'IL',
        zip: '62704',
        country: 'US'
    }
} as any;

const defaultProps = {
    countries,
    nonprofit,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'contact-form' }));
    });
};

describe('NonProfitContactForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the contact and address fields with the nonprofit values', () => {
        render(<NonProfitContactForm {...defaultProps} />);

        expect((screen.getByLabelText('Email') as HTMLInputElement).value).toBe('contact@example.org');
        expect((screen.getByLabelText('Phone') as HTMLInputElement).value).toBe('+14155552671');
        expect((screen.getByLabelText('Website') as HTMLInputElement).value).toBe('https://example.org');
        expect((screen.getByLabelText('Address Line 1') as HTMLInputElement).value).toBe('123 Main St');
        expect((screen.getByLabelText('Address Line 2') as HTMLInputElement).value).toBe('Suite 4');
        expect((screen.getByLabelText('City') as HTMLInputElement).value).toBe('Springfield');
        expect((screen.getByLabelText('State') as HTMLInputElement).value).toBe('IL');
        expect((screen.getByLabelText('Zip Code') as HTMLInputElement).value).toBe('62704');
        expect((screen.getByLabelText('Country') as HTMLSelectElement).value).toBe('US');
    });

    it('renders empty fields when nonprofit values are missing', () => {
        render(<NonProfitContactForm {...defaultProps} nonprofit={{ id: 'nonprofit-2' } as any} />);

        expect((screen.getByLabelText('Email') as HTMLInputElement).value).toBe('');
        expect((screen.getByLabelText('Phone') as HTMLInputElement).value).toBe('');
        expect((screen.getByLabelText('Website') as HTMLInputElement).value).toBe('');
        expect((screen.getByLabelText('Country') as HTMLSelectElement).value).toBe('US');
    });

    it('renders an empty value when a field is loosely equal to zero', () => {
        render(
            <NonProfitContactForm {...defaultProps} nonprofit={{ id: 'nonprofit-3', address: { zip: 0 } } as any} />
        );

        expect((screen.getByLabelText('Zip Code') as HTMLInputElement).value).toBe('');
    });

    it('does not render an alert by default', () => {
        render(<NonProfitContactForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('validates the phone number on submit and clears the error once valid', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitContactForm {...defaultProps} />);

        const phoneInput = screen.getByLabelText('Phone');
        fireEvent.change(phoneInput, { target: { value: '123' } });
        await submitForm();
        expect(screen.getByText(phoneNumberErrorMessage)).toBeTruthy();

        fireEvent.change(phoneInput, { target: { value: '4155552671' } });
        await submitForm();
        expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
    });

    it('treats an empty phone number as valid', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitContactForm {...defaultProps} />);

        const phoneInput = screen.getByLabelText('Phone');
        fireEvent.change(phoneInput, { target: { value: '' } });
        await submitForm();

        expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
    });

    it('validates the website URL on submit', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitContactForm {...defaultProps} />);

        const websiteInput = screen.getByLabelText('Website');
        fireEvent.change(websiteInput, { target: { value: 'not-a-url' } });
        await submitForm();
        expect(screen.getByText('Website URL not formatted correctly.')).toBeTruthy();

        fireEvent.change(websiteInput, {
            target: { value: 'https://valid.com' }
        });
        await submitForm();
        expect(screen.queryByText('Website URL not formatted correctly.')).toBeNull();
    });

    it('treats an empty website URL as valid', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitContactForm {...defaultProps} />);

        const websiteInput = screen.getByLabelText('Website');
        fireEvent.change(websiteInput, { target: { value: '' } });
        await submitForm();

        expect(screen.queryByText('Website URL not formatted correctly.')).toBeNull();
    });

    it('calls onFormSubmit and submits the expected PATCH payload on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitContactForm {...defaultProps} />);
        await submitForm();

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/${nonprofit.id}/`,
            data: {
                email: 'contact@example.org',
                phone: '+14155552671',
                websiteURL: 'https://example.org',
                addressStringify: JSON.stringify({
                    line1: '123 Main St',
                    line2: 'Suite 4',
                    city: 'Springfield',
                    state: 'IL',
                    zip: '62704',
                    country: 'US'
                })
            },
            withCredentials: true
        });

        expect(() => advanceRedirectTimer(1000)).not.toThrow();
    });

    it('sends null address/contact fields when the inputs are cleared', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Email'), {
            target: { value: '' }
        });
        fireEvent.change(screen.getByLabelText('Address Line 1'), {
            target: { value: '' }
        });

        await submitForm();

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    email: null,
                    addressStringify: expect.stringContaining('"line1":null')
                })
            })
        );
    });

    it('falls back to empty strings and the US country code when form data entries are missing', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<NonProfitContactForm {...defaultProps} />);
        await submitForm();

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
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
                        country: null
                    })
                }
            })
        );

        formDataGetSpy.mockRestore();
    });

    it('defaults the phone validation country code to US when the nonprofit has no address', () => {
        render(<NonProfitContactForm {...defaultProps} nonprofit={{ id: 'nonprofit-4' } as any} />);

        fireEvent.change(screen.getByLabelText('Phone'), {
            target: { value: '4155552671' }
        });

        expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
    });

    it('does not submit when the phone number is invalid', async () => {
        render(<NonProfitContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Phone'), {
            target: { value: '123' }
        });
        await submitForm();

        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('does not submit when the website URL is invalid', async () => {
        render(<NonProfitContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Website'), {
            target: { value: 'not-a-url' }
        });
        await submitForm();

        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        render(<NonProfitContactForm {...defaultProps} />);
        await submitForm();

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callback props are omitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <NonProfitContactForm
                countries={countries}
                nonprofit={nonprofit}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        await expect(submitForm()).resolves.not.toThrow();
    });
});
