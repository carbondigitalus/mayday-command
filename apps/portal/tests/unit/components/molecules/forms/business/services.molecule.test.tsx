// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessServicesForm from '@/components/molecules/forms/business/services.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import NAICSCode from '@mayday-command/utils/interfaces/NAICSCode.interface';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Autocomplete: ({ label, defaultItems, children, onSelectionChange }: any) => (
        <div>
            <label htmlFor='add-naics'>{label}</label>
            <select id='add-naics' onChange={(event) => onSelectionChange?.(event.target.value)}>
                <option value='' />
                {defaultItems?.map((item: any) => {
                    const node = children(item);
                    return (
                        <option key={node.key} value={node.key}>
                            {node.props.children}
                        </option>
                    );
                })}
            </select>
        </div>
    ),
    AutocompleteItem: ({ children }: any) => <>{children}</>,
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
    Chip: ({ children, onClose }: any) => (
        <div>
            <span>{children}</span>
            <button type='button' aria-label={`remove-${React.Children.toArray(children).join('')}`} onClick={onClose}>
                remove
            </button>
        </div>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='business-services-form' onSubmit={onSubmit}>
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

const naicsCodes: NAICSCode[] = [
    { code: 111, title: 'Farming' },
    { code: 222, title: 'Utilities' },
    { code: 333, title: 'Manufacturing' }
];

const business: BusinessDTO = {
    id: 'business-1',
    industryCodeNAICS: [111],
    services: [
        {
            name: 'Consulting',
            price: 100,
            description: 'General consulting.',
            pageURL: 'https://example.com/consulting'
        }
    ]
} as unknown as BusinessDTO;

const defaultProps = {
    business,
    naicsCodes,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'business-services-form' }));
}

describe('BusinessServicesForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the existing service rows', () => {
            render(<BusinessServicesForm {...defaultProps} />);

            expect(screen.getByText('Service Item: 1')).toBeTruthy();
            expect(screen.getAllByLabelText('Name')[0]).toHaveValue('Consulting');
            expect(screen.getAllByLabelText('Website Service Page URL')[0]).toHaveValue(
                'https://example.com/consulting'
            );
            expect(screen.getAllByLabelText('Price')[0]).toHaveValue('100');
            expect(screen.getAllByLabelText('Description')[0]).toHaveValue('General consulting.');
        });

        it('renders the initially selected NAICS codes', () => {
            render(<BusinessServicesForm {...defaultProps} />);

            expect(screen.getByText('111: Farming')).toBeTruthy();
            expect(screen.getByText('1/10 codes selected')).toBeTruthy();
        });

        it('does not render an alert by default', () => {
            render(<BusinessServicesForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('shows a blank field for a service with null values', () => {
            const businessWithNullFields: BusinessDTO = {
                ...business,
                services: [
                    {
                        name: null,
                        price: null,
                        description: null,
                        pageURL: null
                    }
                ]
            } as unknown as BusinessDTO;

            render(<BusinessServicesForm {...defaultProps} business={businessWithNullFields} />);

            expect(screen.getByLabelText('Name')).toHaveValue('');
            expect(screen.getByLabelText('Price')).toHaveValue('');
        });
    });

    describe('handleAddService', () => {
        it('adds a new blank service row', () => {
            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'Add Service' }));

            expect(screen.getByText('Service Item: 2')).toBeTruthy();
            expect(screen.getAllByLabelText('Name')).toHaveLength(2);
            expect(screen.getAllByLabelText('Name')[1]).toHaveValue('');
        });
    });

    describe('handleDeleteService', () => {
        it('removes a service row', () => {
            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'Delete Service' }));

            expect(screen.queryByText('Service Item: 1')).toBeNull();
            expect(screen.queryAllByLabelText('Name')).toHaveLength(0);
        });
    });

    describe('schema validation: service page URL', () => {
        it('marks an invalid service page URL as invalid on submit', async () => {
            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Website Service Page URL'), { target: { value: 'not-a-url' } });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();
        });

        it('shows no error for a valid URL on submit', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Website Service Page URL'), {
                target: { value: 'https://example.com/new-page' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
        });

        it('treats an empty service page URL as valid', async () => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Website Service Page URL'), { target: { value: '' } });

            await act(async () => {
                submitForm();
            });

            expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
        });
    });

    describe('addNAICSCode', () => {
        it('adds a NAICS code when selected from the autocomplete', () => {
            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Add NAICS Code'), {
                target: { value: '222' }
            });

            expect(screen.getByText('222: Utilities')).toBeTruthy();
            expect(screen.getByText('2/10 codes selected')).toBeTruthy();
        });

        it('does not add a NAICS code that is already selected', () => {
            const ref = React.createRef<BusinessServicesForm>();
            render(<BusinessServicesForm {...defaultProps} ref={ref} />);

            act(() => {
                (ref.current as any).addNAICSCode('111');
            });

            expect(screen.getByText('1/10 codes selected')).toBeTruthy();
        });

        it('does not add a NAICS code once the 10 code limit is reached', () => {
            const manyCodes: NAICSCode[] = Array.from({ length: 11 }, (_, index) => ({
                code: index,
                title: `Code ${index}`
            }));
            const businessWithTen: BusinessDTO = {
                ...business,
                industryCodeNAICS: manyCodes.slice(0, 10).map((c) => c.code)
            } as unknown as BusinessDTO;

            const ref = React.createRef<BusinessServicesForm>();
            render(
                <BusinessServicesForm {...defaultProps} business={businessWithTen} naicsCodes={manyCodes} ref={ref} />
            );

            act(() => {
                (ref.current as any).addNAICSCode('10');
            });

            expect(screen.getByText('10/10 codes selected')).toBeTruthy();
        });

        it('shows the max message and hides the autocomplete at the limit', () => {
            const manyCodes: NAICSCode[] = Array.from({ length: 11 }, (_, index) => ({
                code: index,
                title: `Code ${index}`
            }));
            const businessWithTen: BusinessDTO = {
                ...business,
                industryCodeNAICS: manyCodes.slice(0, 10).map((c) => c.code)
            } as unknown as BusinessDTO;

            render(<BusinessServicesForm {...defaultProps} business={businessWithTen} naicsCodes={manyCodes} />);

            expect(screen.getByText('Maximum of 10 codes reached. Remove a code to add another.')).toBeTruthy();
            expect(screen.queryByLabelText('Add NAICS Code')).toBeNull();
        });

        it('shows a message when all NAICS codes are selected', () => {
            const oneCode: NAICSCode[] = [{ code: 111, title: 'Farming' }];

            render(<BusinessServicesForm {...defaultProps} naicsCodes={oneCode} />);

            expect(screen.getByText('All available NAICS codes have been selected.')).toBeTruthy();
        });
    });

    describe('removeNAICSCode', () => {
        it('removes a NAICS code when its chip is closed', () => {
            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'remove-111: Farming' }));

            expect(screen.queryByRole('button', { name: 'remove-111: Farming' })).toBeNull();
            expect(screen.getByText('0/10 codes selected')).toBeTruthy();
        });
    });

    describe('submitForm', () => {
        it('calls axios with the assembled services and NAICS codes', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Name'), {
                target: { value: 'Updated Consulting' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-1/`,
                data: {
                    servicesStringify: JSON.stringify([
                        {
                            name: 'Updated Consulting',
                            description: 'General consulting.',
                            price: 100,
                            pageURL: 'https://example.com/consulting'
                        }
                    ]),
                    industryCodeNAICSStringify: JSON.stringify([111])
                },
                withCredentials: true
            });
        });

        it('submits an empty services array when all rows are deleted', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessServicesForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'Delete Service' }));

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-1/`,
                data: {
                    servicesStringify: JSON.stringify([]),
                    industryCodeNAICSStringify: JSON.stringify([111])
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

            render(<BusinessServicesForm {...defaultProps} />);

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

            render(<BusinessServicesForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
