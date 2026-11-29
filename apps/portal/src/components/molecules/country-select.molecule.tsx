// NPM Modules
import { Autocomplete, AutocompleteItem } from '@heroui/react';
import * as React from 'react';

// Custom Modules
import { sanitizeCountryName } from 'utils/countries/sanitizeCountryName';
import Country from 'utils/interfaces/country.interface';

interface ComponentProps {
    /** Classes for the field, e.g. to make it span the columns of a grid it is placed in. */
    className?: string;
    countries: Country[];
    /** Alpha-2 code selected when `selectedCountry` is missing, or isn't in `countries`. */
    defaultCountry?: string;
    label?: string;
    /** Name of the form field that submits the selected country's alpha-2 code. */
    name: string;
    /** Alpha-2 code of the country already saved, if any. */
    selectedCountry?: string | null;
}

interface ComponentState {
    /** Alpha-2 code of the selected country, or an empty string when none is selected. */
    selectedKey: string;
}

/** A searchable list of countries: type to narrow the list, or open it and scroll. It shows country names, and submits
 * the selected country's two letter alpha-2 code (`US`) with the form under `name`. The saved country is selected when
 * there is one, and the United States otherwise.
 *
 * The list is tidied before it is shown, whatever it arrives as. Each country is listed once: the countries table can
 * hold a row for every calling code a country has, and rows that share an alpha-2 code would otherwise share a key, and
 * be selected together. Names are written in plain ASCII, with any garbled encoding repaired, and the list is put in
 * alphabetical order. */
export default class CountrySelect extends React.Component<ComponentProps, ComponentState> {
    static defaultProps = {
        defaultCountry: 'US',
        label: 'Country'
    };

    constructor(props: ComponentProps) {
        super(props);

        this.state = { selectedKey: this.initialKey };

        this.handleSelectionChange = this.handleSelectionChange.bind(this);
    }

    private get initialKey(): string {
        const { countries, defaultCountry, selectedCountry } = this.props;
        const isListed = (alpha2?: string | null) =>
            Boolean(alpha2) && countries.some((item) => item.alpha2 === alpha2);

        if (isListed(selectedCountry)) {
            return selectedCountry;
        }

        return isListed(defaultCountry) ? defaultCountry : '';
    }

    /** The countries as they are listed: names sanitized, one row per alpha-2 code (the first), in alphabetical order. */
    private get listedCountries(): Country[] {
        const seen = new Set<string>();

        return this.props.countries
            .map((country) => ({ ...country, name: sanitizeCountryName(country.name) }))
            .filter((country) => {
                if (seen.has(country.alpha2)) {
                    return false;
                }

                seen.add(country.alpha2);

                return true;
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    /** Clearing the text deselects in the input, which would leave the form with no country. Only a chosen country is
     * kept, so a cleared field goes back to the chosen country when it loses focus. */
    private handleSelectionChange(key: React.Key | null) {
        if (key !== null) {
            this.setState({ selectedKey: String(key) });
        }
    }

    render() {
        const { className, label, name } = this.props;

        return (
            <>
                <input name={name} type='hidden' value={this.state.selectedKey} />
                <Autocomplete
                    className={className}
                    classNames={{ listboxWrapper: 'search-select-list' }}
                    inputProps={{ classNames: { label: 'font-bold text-greenDarkest! text-md' } }}
                    isClearable={false}
                    label={label}
                    labelPlacement='outside'
                    listboxProps={{
                        itemClasses: {
                            base: [
                                'data-[hover=true]:bg-greenLightest',
                                'data-[selectable=true]:focus:bg-greenLightest',
                                'data-[selected=true]:bg-sandLight'
                            ]
                        }
                    }}
                    onSelectionChange={this.handleSelectionChange}
                    selectedKey={this.state.selectedKey || null}
                    placeholder='Search and select a country'
                    scrollShadowProps={{ hideScrollBar: false }}
                >
                    {this.listedCountries.map((country: Country) => (
                        <AutocompleteItem key={country.alpha2}>{country.name}</AutocompleteItem>
                    ))}
                </Autocomplete>
            </>
        );
    }
}
