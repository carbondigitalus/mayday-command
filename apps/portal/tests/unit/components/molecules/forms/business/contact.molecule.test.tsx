// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessContactForm from '@/components/molecules/forms/business/contact.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import Country from 'utils/interfaces/country.interface';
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
        <form aria-label='business-contact-form' onSubmit={onSubmit}>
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

const countries: Country[] = [
    { id: '1', name: 'United States', alpha2: 'US', alpha3: 'USA', phone: 1 },
    { id: '2', name: 'Canada', alpha2: 'CA', alpha3: 'CAN', phone: 1 }
];

const business: BusinessDTO = {
    id: 'business-1',
    email: 'old@example.com',
    phone: '2025550100',
    websiteURL: 'https://old.example.com',
    address: {
        line1: '1 Main St',
        line2: '',
        city: 'Anytown',
        state: 'CA',
        zip: '90210',
        country: 'US'
    }
} as unknown as BusinessDTO;

const defaultProps = {
    business,
    countries,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function getInput(label: string) {
    return screen.getByLabelText(label) as HTMLInputElement;
}

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'business-contact-form' }));
}

describe('BusinessContactForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the business fields with existing values', () => {
            render(<BusinessContactForm {...defaultProps} />);

            expect(getInput('Email').value).toBe('old@example.com');
            expect(getInput('Phone').value).toBe('2025550100');
            expect(getInput('Website').value).toBe('https://old.example.com');
            expect(getInput('Address Line 1').value).toBe('1 Main St');
            expect(getInput('City').value).toBe('Anytown');
            expect(getInput('State').value).toBe('CA');
            expect(getInput('Zip Code').value).toBe('90210');
        });

        it('renders blank fields when the business has no values', () => {
            const emptyBusiness: BusinessDTO = {
                id: 'business-2'
            } as BusinessDTO;

            render(<BusinessContactForm {...defaultProps} business={emptyBusiness} />);

            expect(getInput('Email').value).toBe('');
            expect(getInput('Phone').value).toBe('');
            expect(getInput('Address Line 1').value).toBe('');
        });

        it('does not render an alert by default', () => {
            render(<BusinessContactForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('schema validation: phone', () => {
        it('marks an invalid phone number as invalid on submit', async () => {
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Phone'), { target: { value: '123' } });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByText(phoneNumberErrorMessage)).toBeTruthy();
        });

        it('shows no phone error for a valid number on submit', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Phone'), {
                target: { value: '2025550123' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
        });

        it('treats an empty phone number as valid', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Phone'), { target: { value: '' } });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
        });

        it('falls back to US when the business has no address country', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            const emptyBusiness: BusinessDTO = {
                id: 'business-2'
            } as BusinessDTO;

            render(<BusinessContactForm {...defaultProps} business={emptyBusiness} />);

            fireEvent.change(getInput('Phone'), {
                target: { value: '2025550123' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText(phoneNumberErrorMessage)).toBeNull();
        });
    });

    describe('schema validation: website', () => {
        it('marks an invalid website URL as invalid on submit', async () => {
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Website'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByText('Website URL not formatted correctly.')).toBeTruthy();
        });

        it('shows no website error for a valid URL on submit', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Website'), {
                target: { value: 'https://example.com' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText('Website URL not formatted correctly.')).toBeNull();
        });

        it('treats an empty website URL as valid', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Website'), { target: { value: '' } });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText('Website URL not formatted correctly.')).toBeNull();
        });
    });

    describe('submitForm', () => {
        it('does not call axios when the phone number is invalid', async () => {
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Phone'), {
                target: { value: 'not-a-phone' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).not.toHaveBeenCalled();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('does not call axios when the website URL is invalid', async () => {
            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Website'), {
                target: { value: 'not-a-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('calls axios with the assembled data on a valid submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessContactForm {...defaultProps} />);

            fireEvent.change(getInput('Email'), {
                target: { value: 'new@example.com' }
            });
            fireEvent.change(getInput('Address Line 2'), {
                target: { value: 'Suite 2' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-1/`,
                data: {
                    email: 'new@example.com',
                    phone: '2025550100',
                    websiteURL: 'https://old.example.com',
                    addressStringify: JSON.stringify({
                        line1: '1 Main St',
                        line2: 'Suite 2',
                        city: 'Anytown',
                        state: 'CA',
                        zip: '90210',
                        country: 'US'
                    })
                },
                withCredentials: true
            });
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('sends null for blank optional fields', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            const emptyBusiness: BusinessDTO = {
                id: 'business-2'
            } as BusinessDTO;

            render(<BusinessContactForm {...defaultProps} business={emptyBusiness} />);

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-2/`,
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

        it('schedules a page reload after a successful update', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessContactForm {...defaultProps} />);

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

            render(<BusinessContactForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
