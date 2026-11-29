// NPM Modules
import { fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import CountrySelect from '@/components/molecules/country-select.molecule';
import Country from '@/utils/interfaces/country.interface';

jest.mock('@heroui/react', () => {
    const ReactLib = jest.requireActual<typeof React>('react');

    return {
        // A native select standing in for the searchable input: one option per item, showing the selected country.
        // Choosing the empty option reports no selection, as clearing the text does. The settings the component gives
        // it are exposed as attributes, so they can be checked.
        Autocomplete: ({ children, className, label, onSelectionChange, placeholder, selectedKey, ...props }: any) => (
            <div
                className={className}
                data-class-names={JSON.stringify(props.classNames)}
                data-clearable={String(props.isClearable)}
                data-input-class-names={JSON.stringify(props.inputProps?.classNames)}
                data-label-placement={props.labelPlacement}
                data-scroll-shadow={JSON.stringify(props.scrollShadowProps)}
            >
                <label htmlFor='country'>{label}</label>
                <select
                    id='country'
                    onChange={(event) => onSelectionChange(event.target.value === '' ? null : event.target.value)}
                    value={selectedKey ?? ''}
                >
                    <option value=''>{placeholder}</option>
                    {ReactLib.Children.map(children, (child: any) => (
                        <option key={child.key} value={child.key}>
                            {child.props.children}
                        </option>
                    ))}
                </select>
            </div>
        ),
        AutocompleteItem: ({ children }: any) => children
    };
});

const countries: Country[] = [
    { id: '1', name: 'Canada', alpha2: 'CA', alpha3: 'CAN', phone: 1 },
    { id: '2', name: 'Dominican Republic', alpha2: 'DO', alpha3: 'DOM', phone: 1 },
    { id: '3', name: 'United States of America', alpha2: 'US', alpha3: 'USA', phone: 1 }
];

function submittedValue(container: HTMLElement) {
    return new FormData(container.querySelector('form') as HTMLFormElement).get('addressCountry');
}

function renderSelect(props: Record<string, unknown> = {}) {
    return render(
        <form>
            <CountrySelect countries={countries} name='addressCountry' {...props} />
        </form>
    );
}

describe('CountrySelect', () => {
    describe('the selected country', () => {
        it('is the United States when no country is saved', () => {
            const { container } = renderSelect();

            expect(screen.getByLabelText('Country')).toHaveValue('US');
            expect(submittedValue(container)).toBe('US');
        });

        it.each([[null], [undefined], ['']])('is the United States when the saved country is %j', (selectedCountry) => {
            const { container } = renderSelect({ selectedCountry });

            expect(submittedValue(container)).toBe('US');
        });

        it('is the saved country when there is one', () => {
            const { container } = renderSelect({ selectedCountry: 'CA' });

            expect(screen.getByLabelText('Country')).toHaveValue('CA');
            expect(submittedValue(container)).toBe('CA');
        });

        it('is the default when the saved country is not in the list', () => {
            const { container } = renderSelect({ selectedCountry: 'ZZ' });

            expect(submittedValue(container)).toBe('US');
        });

        it('is the default country that was asked for', () => {
            const { container } = renderSelect({ defaultCountry: 'CA' });

            expect(submittedValue(container)).toBe('CA');
        });

        it('is empty when neither the saved nor the default country is in the list', () => {
            const { container } = renderSelect({ defaultCountry: 'ZZ', selectedCountry: 'YY' });

            expect(submittedValue(container)).toBe('');
        });
    });

    describe('what the form submits', () => {
        it('is the two letter code of the chosen country, not its name', () => {
            const { container } = renderSelect();

            fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'DO' } });

            expect(submittedValue(container)).toBe('DO');
            expect(submittedValue(container)).not.toBe('Dominican Republic');
        });

        it('uses the field name it is given', () => {
            const { container } = render(
                <form>
                    <CountrySelect countries={countries} name='country' />
                </form>
            );

            expect(new FormData(container.querySelector('form') as HTMLFormElement).get('country')).toBe('US');
        });
    });

    it('lists every country it is given, once each', () => {
        renderSelect();

        expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
            'Search and select a country',
            'Canada',
            'Dominican Republic',
            'United States of America'
        ]);
    });

    it('lists a country once when the list has a row for each of its calling codes', () => {
        render(
            <form>
                <CountrySelect
                    countries={[
                        { id: '1', name: 'Bahamas', alpha2: 'BS', alpha3: 'BHS', phone: 1 },
                        { id: '2', name: 'Bahamas', alpha2: 'BS', alpha3: 'BHS', phone: 242 },
                        { id: '3', name: 'Dominican Republic', alpha2: 'DO', alpha3: 'DOM', phone: 1 },
                        { id: '4', name: 'Dominican Republic', alpha2: 'DO', alpha3: 'DOM', phone: 809 },
                        { id: '5', name: 'Dominican Republic', alpha2: 'DO', alpha3: 'DOM', phone: 829 },
                        { id: '6', name: 'Dominican Republic', alpha2: 'DO', alpha3: 'DOM', phone: 849 },
                        { id: '7', name: 'United States of America', alpha2: 'US', alpha3: 'USA', phone: 1 }
                    ]}
                    name='addressCountry'
                />
            </form>
        );

        expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
            'Search and select a country',
            'Bahamas',
            'Dominican Republic',
            'United States of America'
        ]);
    });

    it('lists the names in plain ASCII and in alphabetical order, repairing garbled ones', () => {
        const garbled = new TextDecoder('macintosh').decode(Buffer.from('São Tomé & Príncipe', 'utf8'));

        render(
            <form>
                <CountrySelect
                    countries={[
                        { id: '1', name: 'Samoa', alpha2: 'WS', alpha3: 'WSM', phone: 685 },
                        { id: '2', name: garbled, alpha2: 'ST', alpha3: 'STP', phone: 239 },
                        { id: '3', name: 'Saudi Arabia', alpha2: 'SA', alpha3: 'SAU', phone: 966 },
                        { id: '4', name: 'San Marino', alpha2: 'SM', alpha3: 'SMR', phone: 378 },
                        { id: '5', name: 'Curaçao', alpha2: 'CW', alpha3: 'CUW', phone: 599 }
                    ]}
                    name='addressCountry'
                />
            </form>
        );

        expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
            'Search and select a country',
            'Curacao',
            'Samoa',
            'San Marino',
            'Sao Tome & Principe',
            'Saudi Arabia'
        ]);
    });

    it('submits the code of a country whose name was garbled', () => {
        const garbled = new TextDecoder('macintosh').decode(Buffer.from('São Tomé & Príncipe', 'utf8'));
        const { container } = render(
            <form>
                <CountrySelect
                    countries={[{ id: '2', name: garbled, alpha2: 'ST', alpha3: 'STP', phone: 239 }]}
                    name='addressCountry'
                    selectedCountry='ST'
                />
            </form>
        );

        expect(submittedValue(container)).toBe('ST');
    });

    it('labels the field Country unless told otherwise', () => {
        const { unmount } = renderSelect();

        expect(screen.getByLabelText('Country')).toBeInTheDocument();
        unmount();

        renderSelect({ label: 'Nation' });

        expect(screen.getByLabelText('Nation')).toBeInTheDocument();
    });

    it('keeps the chosen country when the text is cleared, so the form never submits no country', () => {
        const { container } = renderSelect({ selectedCountry: 'CA' });

        fireEvent.change(screen.getByLabelText('Country'), { target: { value: '' } });

        expect(screen.getByLabelText('Country')).toHaveValue('CA');
        expect(submittedValue(container)).toBe('CA');
    });

    it('has no clear button, since a country is always selected', () => {
        const { container } = renderSelect();

        expect(container.querySelector('[data-clearable]')).toHaveAttribute('data-clearable', 'false');
    });

    it('shows the scrollbar on the list', () => {
        const { container } = renderSelect();
        const wrapper = container.querySelector('[data-scroll-shadow]');

        expect(JSON.parse(wrapper?.getAttribute('data-scroll-shadow') ?? '{}')).toEqual({ hideScrollBar: false });
    });

    it('marks the list so its scrollbar can be styled', () => {
        const { container } = renderSelect();
        const classNames = JSON.parse(
            container.querySelector('[data-class-names]')?.getAttribute('data-class-names') ?? '{}'
        );

        expect(classNames.listboxWrapper).toBe('search-select-list');
    });

    it('makes the label bold and dark green', () => {
        const { container } = renderSelect();
        const inputClassNames = JSON.parse(
            container.querySelector('[data-input-class-names]')?.getAttribute('data-input-class-names') ?? '{}'
        );

        expect(inputClassNames.label).toBe('font-bold text-greenDarkest! text-md');
    });

    it('puts the label above the field', () => {
        const { container } = renderSelect();

        expect(container.querySelector('[data-label-placement]')).toHaveAttribute('data-label-placement', 'outside');
    });

    it('lets the form place the field, for example across the columns of a grid', () => {
        const { container } = renderSelect({ className: 'md:col-span-2' });

        expect(container.querySelector('[data-label-placement]')).toHaveClass('md:col-span-2');
    });
});
