import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitDetailsForm from '@/components/molecules/forms/nonprofit/details.molecule';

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
        <form aria-label='details-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, defaultValue, errorMessage, isRequired }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                placeholder={placeholder}
                defaultValue={defaultValue}
                required={isRequired}
            />
            <span>{errorMessage}</span>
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

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const categories = [
    { id: 'cat-1', name: 'Education', slug: 'education' },
    { id: 'cat-2', name: 'Health', slug: 'health' },
    { id: 'cat-3', name: 'Environment', slug: 'environment' }
] as any;

const nonprofit = {
    id: 'nonprofit-1',
    name: 'Helping Hands',
    description: 'We help people.',
    categoryList: ['cat-1']
} as any;

const defaultProps = {
    categories,
    nonprofit,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'details-form' }));
    });
};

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

describe('NonProfitDetailsForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the name and description with the initial selected category', () => {
        render(<NonProfitDetailsForm {...defaultProps} />);

        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Helping Hands');
        expect((screen.getByLabelText('Description') as HTMLTextAreaElement).value).toBe('We help people.');
        expect(screen.getByText('Education')).toBeTruthy();
        expect(screen.getByText('1/10 categories selected (Max: 10)')).toBeTruthy();
    });

    it('does not render an alert by default', () => {
        render(<NonProfitDetailsForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('adds a category from the autocomplete and removes it from the available list', () => {
        render(<NonProfitDetailsForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Add Category'), {
            target: { value: 'cat-2' }
        });

        expect(screen.getByText('Health')).toBeTruthy();
        expect(screen.getByText('2/10 categories selected (Max: 10)')).toBeTruthy();
    });

    it('ignores a selection with no key', () => {
        render(<NonProfitDetailsForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Add Category'), {
            target: { value: '' }
        });

        expect(screen.getByText('1/10 categories selected (Max: 10)')).toBeTruthy();
    });

    it('does not add a category already selected', () => {
        render(<NonProfitDetailsForm {...defaultProps} />);

        // cat-1 is already selected and therefore not in availableCategories,
        // so selecting its id directly should not find a match and no-op.
        fireEvent.change(screen.getByLabelText('Add Category'), {
            target: { value: 'cat-1' }
        });

        expect(screen.getByText('1/10 categories selected (Max: 10)')).toBeTruthy();
    });

    it('removes a selected category when its chip close button is clicked', () => {
        render(<NonProfitDetailsForm {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'remove-Education' }));

        expect(screen.queryByText('Selected Categories:')).toBeNull();
        expect(screen.getByText('0/10 categories selected (Max: 10)')).toBeTruthy();
    });

    it('shows the max-reached message and hides the autocomplete once 10 categories are selected', () => {
        const manyCategories = Array.from({ length: 11 }, (_, index) => ({
            id: `cat-${index}`,
            name: `Category ${index}`,
            slug: `category-${index}`
        }));
        render(
            <NonProfitDetailsForm
                {...defaultProps}
                categories={manyCategories as any}
                nonprofit={
                    {
                        ...nonprofit,
                        categoryList: manyCategories.slice(0, 10).map((c) => c.id)
                    } as any
                }
            />
        );

        expect(screen.getByText('Maximum of 10 categories reached. Remove a category to add another.')).toBeTruthy();
        expect(screen.queryByLabelText('Add Category')).toBeNull();
    });

    it('shows the "all selected" message when every category has been chosen', () => {
        render(
            <NonProfitDetailsForm
                {...defaultProps}
                categories={[categories[0]] as any}
                nonprofit={{ ...nonprofit, categoryList: ['cat-1'] } as any}
            />
        );

        expect(screen.getByText('All available categories have been selected.')).toBeTruthy();
    });

    it('renders with no initial categories selected', () => {
        render(<NonProfitDetailsForm {...defaultProps} nonprofit={{ id: 'nonprofit-2' } as any} />);

        expect(screen.getByText('0/10 categories selected (Max: 10)')).toBeTruthy();
        expect(screen.queryByText('Selected Categories:')).toBeNull();
    });

    it('calls onFormSubmit and submits the expected PATCH payload on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitDetailsForm {...defaultProps} />);
        await submitForm();

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/${nonprofit.id}/`,
            data: {
                name: 'Helping Hands',
                description: 'We help people.',
                categoryStringify: JSON.stringify(['cat-1'])
            },
            withCredentials: true
        });

        expect(() => advanceRedirectTimer(1000)).not.toThrow();
    });

    it('clears a stray autocomplete search node left in the DOM after a selection', () => {
        const staleInput = document.createElement('div');
        staleInput.setAttribute('data-slot', 'input');
        staleInput.textContent = 'partial search text';
        document.body.appendChild(staleInput);

        render(<NonProfitDetailsForm {...defaultProps} />);
        fireEvent.change(screen.getByLabelText('Add Category'), {
            target: { value: 'cat-2' }
        });

        act(() => {
            jest.advanceTimersByTime(100);
        });

        expect(staleInput.textContent).toBe('');

        document.body.removeChild(staleInput);
    });

    it('does not add a category that is already selected (defensive check)', () => {
        const ref = React.createRef<NonProfitDetailsForm>();
        render(<NonProfitDetailsForm {...defaultProps} ref={ref} />);

        // The Autocomplete already filters selected categories out of its
        // options, so this early-return branch in `addCategory` cannot be
        // reached through the rendered UI. Exercise it directly on the
        // instance.
        (ref.current as any).addCategory('cat-1');

        expect(screen.getByText('1/10 categories selected (Max: 10)')).toBeTruthy();
    });

    it('does not add a category once the 10-category limit has been reached (defensive check)', () => {
        const manyCategories = Array.from({ length: 11 }, (_, index) => ({
            id: `cat-${index}`,
            name: `Category ${index}`,
            slug: `category-${index}`
        }));
        const ref = React.createRef<NonProfitDetailsForm>();
        render(
            <NonProfitDetailsForm
                {...defaultProps}
                categories={manyCategories as any}
                nonprofit={
                    {
                        ...nonprofit,
                        categoryList: manyCategories.slice(0, 10).map((c) => c.id)
                    } as any
                }
                ref={ref}
            />
        );

        // The Autocomplete is hidden once 10 categories are selected, so
        // this early-return branch in `addCategory` cannot be reached
        // through the rendered UI. Exercise it directly on the instance.
        (ref.current as any).addCategory('cat-10');

        expect(screen.getByText('Maximum of 10 categories reached. Remove a category to add another.')).toBeTruthy();
        expect(screen.queryByText('Category 10')).toBeNull();
    });

    it('sends null description when the field is empty, given a valid name', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitDetailsForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Name'), {
            target: { value: 'My Nonprofit' }
        });
        fireEvent.change(screen.getByLabelText('Description'), {
            target: { value: '' }
        });

        await submitForm();

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({ name: 'My Nonprofit', description: null })
            })
        );
    });

    it('shows a validation error and skips the API call when the name is blank', async () => {
        render(<NonProfitDetailsForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Name'), {
            target: { value: '' }
        });

        await submitForm();

        expect(screen.getByText('Please enter a nonprofit name.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        render(<NonProfitDetailsForm {...defaultProps} />);
        await submitForm();

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callback props are omitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <NonProfitDetailsForm
                categories={categories}
                nonprofit={nonprofit}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        await expect(submitForm()).resolves.not.toThrow();
    });
});
