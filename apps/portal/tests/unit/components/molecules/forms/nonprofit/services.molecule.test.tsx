import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitServicesForm from '@/components/molecules/forms/nonprofit/services.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, type }: any) => (
        <button type={type ?? 'button'} onClick={onPress}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='services-form' onSubmit={onSubmit}>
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
    ),
    Textarea: ({ label, name, placeholder, defaultValue }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} placeholder={placeholder} defaultValue={defaultValue} />
        </div>
    ),
    Chip: ({ children, onClose }: any) => (
        <span>
            {children}
            <button type='button' aria-label={`remove-${children}`} onClick={onClose}>
                x
            </button>
        </span>
    ),
    // HeroUI's Autocomplete provides items via a render-prop `children`
    // function; the returned <AutocompleteItem key={...}> element still
    // carries `.key`/`.props.children` even though AutocompleteItem itself
    // never receives `key` as a regular prop.
    Autocomplete: ({ label, placeholder, defaultItems, children, onSelectionChange }: any) => (
        <div>
            <label htmlFor='autocomplete-select'>{label}</label>
            <select
                id='autocomplete-select'
                aria-label={label}
                defaultValue=''
                onChange={(event) => onSelectionChange?.(event.target.value || null)}
            >
                <option value=''>{placeholder}</option>
                {defaultItems?.map((item: any) => {
                    const element = children(item);
                    return (
                        <option key={element.key} value={element.key}>
                            {element.props.children}
                        </option>
                    );
                })}
            </select>
        </div>
    ),
    AutocompleteItem: () => null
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

const naicsCodes = [
    { code: 541511, title: 'Custom Computer Programming Services' },
    { code: 611710, title: 'Educational Support Services' },
    { code: 813312, title: 'Environmental, Conservation Organizations' }
] as any;

const nonprofit = {
    id: 'nonprofit-1',
    industryCodeNAICS: [541511],
    services: [
        {
            name: 'Consulting',
            price: 100,
            description: 'Nonprofit consulting services.',
            pageURL: 'https://example.com/service-page'
        }
    ]
} as any;

const defaultProps = {
    naicsCodes,
    nonprofit,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'services-form' }));
    });
};

describe('NonProfitServicesForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the existing service item and selected NAICS code', () => {
        render(<NonProfitServicesForm {...defaultProps} />);

        expect(screen.getByText('Service Item: 1')).toBeTruthy();
        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Consulting');
        expect((screen.getByLabelText('Website Service Page URL') as HTMLInputElement).value).toBe(
            'https://example.com/service-page'
        );
        expect((screen.getByLabelText('Price') as HTMLInputElement).value).toBe('100');
        expect((screen.getByLabelText('Description') as HTMLTextAreaElement).value).toBe(
            'Nonprofit consulting services.'
        );
        expect(screen.getByText('541511: Custom Computer Programming Services')).toBeTruthy();
        expect(screen.getByText('1/10 codes selected (Max: 10)')).toBeTruthy();
    });

    it('does not render an alert by default', () => {
        render(<NonProfitServicesForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('adds a new blank service row when Add Service is clicked', () => {
        render(<NonProfitServicesForm {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Add Service' }));

        expect(screen.getByText('Service Item: 2')).toBeTruthy();
        expect(screen.getAllByLabelText('Name')).toHaveLength(2);
    });

    it('removes a service row when Delete Service is clicked', () => {
        render(<NonProfitServicesForm {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Add Service' }));
        expect(screen.getAllByLabelText('Name')).toHaveLength(2);

        fireEvent.click(screen.getAllByRole('button', { name: 'Delete Service' })[0]);

        expect(screen.getAllByLabelText('Name')).toHaveLength(1);
    });

    it('validates a service URL on submit', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitServicesForm {...defaultProps} />);

        const urlInput = screen.getByLabelText('Website Service Page URL');
        fireEvent.change(urlInput, { target: { value: 'not-a-url' } });
        await submitForm();
        expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();

        fireEvent.change(urlInput, {
            target: { value: 'https://example.com/other-page' }
        });
        await submitForm();
        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('treats an empty service URL as valid', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitServicesForm {...defaultProps} />);

        const urlInput = screen.getByLabelText('Website Service Page URL');
        fireEvent.change(urlInput, { target: { value: '' } });
        await submitForm();

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('shows blank fields for a service item stored with default field values', () => {
        render(
            <NonProfitServicesForm
                {...defaultProps}
                nonprofit={
                    {
                        ...nonprofit,
                        services: [
                            {
                                name: null,
                                price: null,
                                description: null,
                                pageURL: null
                            }
                        ]
                    } as any
                }
            />
        );

        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('');
    });

    it('parses a service item that is stored as a JSON string', () => {
        render(
            <NonProfitServicesForm
                {...defaultProps}
                nonprofit={
                    {
                        ...nonprofit,
                        services: [
                            JSON.stringify({
                                name: 'Stringified Service',
                                price: 50,
                                description: 'From a JSON string.',
                                pageURL: ''
                            })
                        ]
                    } as any
                }
            />
        );

        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Stringified Service');
    });

    it('adds a NAICS code from the autocomplete and removes it from the available list', () => {
        render(<NonProfitServicesForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Add NAICS Code'), {
            target: { value: '611710' }
        });

        expect(screen.getByText('611710: Educational Support Services')).toBeTruthy();
        expect(screen.getByText('2/10 codes selected (Max: 10)')).toBeTruthy();
    });

    it('ignores a NAICS selection with no key', () => {
        render(<NonProfitServicesForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Add NAICS Code'), {
            target: { value: '' }
        });

        expect(screen.getByText('1/10 codes selected (Max: 10)')).toBeTruthy();
    });

    it('removes a selected NAICS code when its chip close button is clicked', () => {
        render(<NonProfitServicesForm {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: /^remove-/ }));

        expect(screen.queryByText('Selected NAICS Codes:')).toBeNull();
        expect(screen.getByText('0/10 codes selected (Max: 10)')).toBeTruthy();
    });

    it('clears a stray autocomplete search node left in the DOM after a NAICS selection', () => {
        const staleInput = document.createElement('div');
        staleInput.setAttribute('data-slot', 'input');
        staleInput.textContent = 'partial search text';
        document.body.appendChild(staleInput);

        render(<NonProfitServicesForm {...defaultProps} />);
        fireEvent.change(screen.getByLabelText('Add NAICS Code'), {
            target: { value: '611710' }
        });

        act(() => {
            jest.advanceTimersByTime(100);
        });

        expect(staleInput.textContent).toBe('');

        document.body.removeChild(staleInput);
    });

    it('does not add a NAICS code that is already selected (defensive check)', () => {
        const ref = React.createRef<NonProfitServicesForm>();
        render(<NonProfitServicesForm {...defaultProps} ref={ref} />);

        // The Autocomplete already filters selected codes out of its
        // options, so this early-return branch in `addNAICSCode` cannot be
        // reached through the rendered UI. Exercise it directly on the
        // instance.
        (ref.current as any).addNAICSCode('541511');

        expect(screen.getByText('1/10 codes selected (Max: 10)')).toBeTruthy();
    });

    it('does not add a NAICS code once the 10-code limit has been reached (defensive check)', () => {
        const manyCodes = Array.from({ length: 11 }, (_, index) => ({
            code: 100000 + index,
            title: `Code ${index}`
        }));
        const ref = React.createRef<NonProfitServicesForm>();
        render(
            <NonProfitServicesForm
                {...defaultProps}
                naicsCodes={manyCodes as any}
                nonprofit={
                    {
                        ...nonprofit,
                        industryCodeNAICS: manyCodes.slice(0, 10).map((c) => c.code)
                    } as any
                }
                ref={ref}
            />
        );

        // The Autocomplete is hidden once 10 codes are selected, so this
        // early-return branch in `addNAICSCode` cannot be reached through
        // the rendered UI. Exercise it directly on the instance.
        (ref.current as any).addNAICSCode('100010');

        expect(screen.getByText('Maximum of 10 codes reached. Remove a code to add another.')).toBeTruthy();
        expect(screen.queryByText('Code 10')).toBeNull();
    });

    it('shows the max-reached message once 10 NAICS codes are selected', () => {
        const manyCodes = Array.from({ length: 11 }, (_, index) => ({
            code: 100000 + index,
            title: `Code ${index}`
        }));
        render(
            <NonProfitServicesForm
                {...defaultProps}
                naicsCodes={manyCodes as any}
                nonprofit={
                    {
                        ...nonprofit,
                        industryCodeNAICS: manyCodes.slice(0, 10).map((c) => c.code)
                    } as any
                }
            />
        );

        expect(screen.getByText('Maximum of 10 codes reached. Remove a code to add another.')).toBeTruthy();
        expect(screen.queryByLabelText('Add NAICS Code')).toBeNull();
    });

    it('shows the "all selected" message when every NAICS code has been chosen', () => {
        render(
            <NonProfitServicesForm
                {...defaultProps}
                naicsCodes={[naicsCodes[0]] as any}
                nonprofit={{ ...nonprofit, industryCodeNAICS: [541511] } as any}
            />
        );

        expect(screen.getByText('All available NAICS codes have been selected.')).toBeTruthy();
    });

    it('renders with no initial NAICS codes selected', () => {
        render(<NonProfitServicesForm {...defaultProps} nonprofit={{ ...nonprofit, industryCodeNAICS: [] } as any} />);

        expect(screen.getByText('0/10 codes selected (Max: 10)')).toBeTruthy();
        expect(screen.queryByText('Selected NAICS Codes:')).toBeNull();
    });

    it('calls onFormSubmit and submits the expected PATCH payload built from services and NAICS codes', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitServicesForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Name'), {
            target: { value: 'Updated Consulting' }
        });

        await submitForm();

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/${nonprofit.id}/`,
            data: {
                servicesStringify: JSON.stringify([
                    {
                        name: 'Updated Consulting',
                        description: 'Nonprofit consulting services.',
                        price: 100,
                        pageURL: 'https://example.com/service-page'
                    }
                ]),
                industryCodeNAICSStringify: JSON.stringify([541511])
            },
            withCredentials: true
        });

        expect(() => advanceRedirectTimer(1000)).not.toThrow();
    });

    it('submits defaulted service field values when the form data has no entries', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<NonProfitServicesForm {...defaultProps} />);
        await submitForm();

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    servicesStringify: JSON.stringify([{ name: '', description: '', price: 0, pageURL: '' }])
                })
            })
        );

        formDataGetSpy.mockRestore();
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        render(<NonProfitServicesForm {...defaultProps} />);
        await submitForm();

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callback props are omitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <NonProfitServicesForm
                naicsCodes={naicsCodes}
                nonprofit={nonprofit}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        await expect(submitForm()).resolves.not.toThrow();
    });
});
