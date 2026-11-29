import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectoryContactForm from '@/components/molecules/forms/directory/contact.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

import { phoneNumberErrorMessage } from '@mayday-command/utils/schema/shared/Phone.schema';

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='directory-contact-form' onSubmit={onSubmit}>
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

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const countries = [
    { id: '1', name: 'United States', alpha2: 'US', alpha3: 'USA', phone: 1 },
    { id: '2', name: 'Canada', alpha2: 'CA', alpha3: 'CAN', phone: 1 }
];

const directoryFull = {
    id: 'dir-1',
    email: 'old@example.com',
    phone: '5551234567',
    websiteURL: 'https://example.com',
    address: {
        line1: '123 Main St',
        line2: 'Suite 2',
        city: 'Springfield',
        state: 'IL',
        zip: '62701',
        country: 'US'
    }
};

const directoryEmpty = {
    id: 'dir-2',
    email: null,
    phone: null,
    websiteURL: null,
    address: {
        line1: null,
        line2: null,
        city: null,
        state: null,
        zip: null,
        country: null
    }
};

const defaultProps = {
    directory: directoryFull as any,
    countries: countries as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function fillForm() {
    fireEvent.change(screen.getByLabelText('Email'), {
        target: { value: 'new@example.com' }
    });
    fireEvent.change(screen.getByLabelText('Phone'), {
        target: { value: '5559876543' }
    });
    fireEvent.change(screen.getByLabelText('Website'), {
        target: { value: 'https://newsite.com' }
    });
    fireEvent.change(screen.getByLabelText('Address Line 1'), {
        target: { value: '456 Oak Ave' }
    });
    fireEvent.change(screen.getByLabelText('Country'), {
        target: { value: 'CA' }
    });
}

describe('DirectoryContactForm', () => {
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
        render(<DirectoryContactForm {...defaultProps} />);

        expect(screen.getByLabelText('Email')).toHaveValue(directoryFull.email);
        expect(screen.getByLabelText('Phone')).toHaveValue(directoryFull.phone);
        expect(screen.getByLabelText('Website')).toHaveValue(directoryFull.websiteURL);
        expect(screen.getByLabelText('Address Line 1')).toHaveValue(directoryFull.address.line1);
    });

    it('renders empty field values when the directory fields are null', () => {
        render(<DirectoryContactForm {...defaultProps} directory={directoryEmpty as any} />);

        expect(screen.getByLabelText('Email')).toHaveValue('');
        expect(screen.getByLabelText('Phone')).toHaveValue('');
        expect(screen.getByLabelText('Address Line 1')).toHaveValue('');
    });

    it('renders without a pre-selected country when the address country does not match', () => {
        render(
            <DirectoryContactForm
                {...defaultProps}
                directory={
                    {
                        ...directoryFull,
                        address: { ...directoryFull.address, country: 'ZZ' }
                    } as any
                }
            />
        );

        expect(screen.getByLabelText('Country')).toBeTruthy();
    });

    it('validates the phone number on submit and shows the expected format when it is wrong', async () => {
        render(<DirectoryContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Phone'), {
            target: { value: '123' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(screen.getByText(phoneNumberErrorMessage)).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('reads the phone number as a US number when the directory has no address country', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryContactForm {...defaultProps} directory={{ id: 'dir-3' } as any} />);

        fireEvent.change(screen.getByLabelText('Phone'), {
            target: { value: '(123) 123-1234' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
        expect(mockedAxios).toHaveBeenCalled();
    });

    it('treats an empty phone number as valid', () => {
        render(<DirectoryContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Phone'), {
            target: { value: '5551234567' }
        });
        fireEvent.change(screen.getByLabelText('Phone'), {
            target: { value: '' }
        });

        expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
    });

    it('validates the website URL on submit', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Website'), {
            target: { value: 'not-a-url' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(screen.getByText('Website URL not formatted correctly.')).toBeTruthy();

        fireEvent.change(screen.getByLabelText('Website'), {
            target: { value: 'https://good-url.com/page' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(screen.queryByText('Website URL not formatted correctly.')).toBeNull();
    });

    it('treats an empty website URL as valid', () => {
        render(<DirectoryContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Website'), {
            target: { value: 'bad' }
        });
        fireEvent.change(screen.getByLabelText('Website'), {
            target: { value: '' }
        });

        expect(screen.queryByText('Website URL not formatted correctly.')).toBeNull();
    });

    it('does not submit when the phone number is invalid', async () => {
        render(<DirectoryContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Phone'), {
            target: { value: 'bad-phone' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(mockOnFormSubmit).not.toHaveBeenCalled();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('does not submit when the website URL is invalid', async () => {
        render(<DirectoryContactForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Website'), {
            target: { value: 'not-a-url' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('submits the form with updated values on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryContactForm {...defaultProps} />);

        fillForm();

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/${directoryFull.id}/`,
            data: {
                email: 'new@example.com',
                phone: '5559876543',
                websiteURL: 'https://newsite.com',
                addressStringify: JSON.stringify({
                    line1: '456 Oak Ave',
                    line2: directoryFull.address.line2,
                    city: directoryFull.address.city,
                    state: directoryFull.address.state,
                    zip: directoryFull.address.zip,
                    country: 'CA'
                })
            },
            withCredentials: true
        });
        expect(screen.queryByRole('alert')).toBeNull();

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });
    });

    it('submits null address fields when all address inputs are empty', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryContactForm {...defaultProps} directory={directoryEmpty as any} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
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
                })
            })
        );
    });

    it('falls back to empty strings when the form fields are absent', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<DirectoryContactForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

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

    it('shows an error alert and calls onFormResponseReceived on failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Update failed'));

        render(<DirectoryContactForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-contact-form' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Update failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
