// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessDetailsForm from '@/components/molecules/forms/business/details.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import BusinessCategory from 'utils/interfaces/business-category.interface';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

const NPO_ID = 'b2657c9b-90f0-4631-acef-06b5a28b63b5';

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Autocomplete: ({ label, defaultItems, children, onSelectionChange }: any) => (
        <div>
            <label htmlFor='add-category'>{label}</label>
            <select id='add-category' onChange={(event) => onSelectionChange?.(event.target.value)}>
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
            <button type='button' aria-label={`remove-${children}`} onClick={onClose}>
                remove
            </button>
        </div>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='business-details-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, defaultValue, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} placeholder={placeholder} defaultValue={defaultValue} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    ),
    Textarea: ({ label, name, defaultValue, placeholder, errorMessage }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} defaultValue={defaultValue} placeholder={placeholder} />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const categories: BusinessCategory[] = [
    { id: 'cat-1', name: 'Retail', slug: 'retail' },
    { id: 'cat-2', name: 'Food Service', slug: 'food-service' },
    { id: 'cat-3', name: 'Construction', slug: 'construction' },
    { id: NPO_ID, name: 'Nonprofit', slug: 'nonprofit' }
];

const business: BusinessDTO = {
    id: 'business-1',
    name: 'My Business',
    description: 'A great business.',
    categoryList: ['cat-1']
} as unknown as BusinessDTO;

const defaultProps = {
    business,
    categories,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'business-details-form' }));
}

describe('BusinessDetailsForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the name and description with existing values', () => {
            render(<BusinessDetailsForm {...defaultProps} />);

            expect(screen.getByLabelText('Name')).toHaveValue('My Business');
            expect(screen.getByLabelText('Description')).toHaveValue('A great business.');
        });

        it('renders the initially selected categories, excluding the NPO category from options', () => {
            render(<BusinessDetailsForm {...defaultProps} />);

            expect(screen.getByText('Retail')).toBeTruthy();
            expect(screen.getByText('1/10 categories selected')).toBeTruthy();
            expect(screen.queryByText('Nonprofit')).toBeNull();
        });

        it('does not render an alert by default', () => {
            render(<BusinessDetailsForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('addCategory', () => {
        it('adds a category when selected from the autocomplete', () => {
            render(<BusinessDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Add Category'), {
                target: { value: 'cat-2' }
            });

            expect(screen.getByText('Food Service')).toBeTruthy();
            expect(screen.getByText('2/10 categories selected')).toBeTruthy();
        });

        it('does not add a category that is already selected', () => {
            // The UI only ever offers not-yet-selected categories, so the
            // duplicate guard is exercised directly against the instance.
            const ref = React.createRef<BusinessDetailsForm>();
            render(<BusinessDetailsForm {...defaultProps} ref={ref} />);

            act(() => {
                (ref.current as any).addCategory('cat-1');
            });

            expect(screen.getByText('1/10 categories selected')).toBeTruthy();
        });

        it('does not add a category once the 10 category limit is reached', () => {
            const tenCategories: BusinessCategory[] = Array.from({ length: 11 }, (_, index) => ({
                id: `cat-${index}`,
                name: `Category ${index}`,
                slug: `category-${index}`
            }));
            const businessWithTen: BusinessDTO = {
                ...business,
                categoryList: tenCategories.slice(0, 10).map((cat) => cat.id)
            } as unknown as BusinessDTO;

            const ref = React.createRef<BusinessDetailsForm>();
            render(
                <BusinessDetailsForm
                    {...defaultProps}
                    business={businessWithTen}
                    categories={tenCategories}
                    ref={ref}
                />
            );

            act(() => {
                (ref.current as any).addCategory('cat-10');
            });

            expect(screen.getByText('10/10 categories selected')).toBeTruthy();
        });

        it('shows a message when all available categories are selected', () => {
            const manyCategories: BusinessCategory[] = [
                { id: 'cat-1', name: 'Retail', slug: 'retail' },
                { id: NPO_ID, name: 'Nonprofit', slug: 'nonprofit' }
            ];

            render(<BusinessDetailsForm {...defaultProps} categories={manyCategories} />);

            expect(screen.getByText('All available categories have been selected.')).toBeTruthy();
        });

        it('prevents adding more than 10 categories and shows the max message', () => {
            const tenCategories: BusinessCategory[] = Array.from({ length: 11 }, (_, index) => ({
                id: `cat-${index}`,
                name: `Category ${index}`,
                slug: `category-${index}`
            }));
            const businessWithTen: BusinessDTO = {
                ...business,
                categoryList: tenCategories.slice(0, 10).map((cat) => cat.id)
            } as unknown as BusinessDTO;

            render(<BusinessDetailsForm {...defaultProps} business={businessWithTen} categories={tenCategories} />);

            expect(
                screen.getByText('Maximum of 10 categories reached. Remove a category to add another.')
            ).toBeTruthy();
            expect(screen.queryByLabelText('Add Category')).toBeNull();
        });
    });

    describe('removeCategory', () => {
        it('removes a category when its chip is closed', () => {
            render(<BusinessDetailsForm {...defaultProps} />);

            fireEvent.click(screen.getByRole('button', { name: 'remove-Retail' }));

            expect(screen.queryByRole('button', { name: 'remove-Retail' })).toBeNull();
            expect(screen.getByText('0/10 categories selected')).toBeTruthy();
            // The removed category becomes available to add again.
            expect(screen.getByRole('option', { name: 'Retail' })).toBeTruthy();
        });
    });

    describe('submitForm', () => {
        it('calls axios with the assembled data on submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Name'), {
                target: { value: 'Updated Name' }
            });
            fireEvent.change(screen.getByLabelText('Description'), {
                target: { value: 'Updated description.' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-1/`,
                data: {
                    name: 'Updated Name',
                    description: 'Updated description.',
                    categoryStringify: JSON.stringify(['cat-1'])
                },
                withCredentials: true
            });
        });

        it('sends null for a blank description', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Description'), {
                target: { value: '' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        description: null
                    })
                })
            );
        });

        it('shows a validation error and skips the API call when the name is blank', async () => {
            render(<BusinessDetailsForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Name'), {
                target: { value: '' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByText('Please enter a business name.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('schedules a page reload after a successful update', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessDetailsForm {...defaultProps} />);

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

            render(<BusinessDetailsForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
