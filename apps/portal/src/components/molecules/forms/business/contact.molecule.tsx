// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { businessContactSchema } from '@mayday-command/utils/schema/BusinessContact.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import Address from '@mayday-command/utils/interfaces/Address.interface';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import CountrySelect from 'components/molecules/country-select.molecule';
import Country from 'utils/interfaces/country.interface';

interface PageProps {
    business: BusinessDTO;
    countries: Country[];
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    fieldErrors: Record<string, string>;
    isError: boolean;
    message: string;
}

export default class BusinessContactForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            fieldErrors: {},
            isError: false,
            message: ''
        };
    }

    private dataUpdate(value: any) {
        if (value && value.length > 0) {
            return value;
        }
        return null;
    }

    private showFieldValue(field: any) {
        if (field === null || field == 0) {
            return '';
        }
        return field;
    }

    private async submitAPICall(data: BusinessDTO) {
        console.log('Begin update.');
        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/${this.props.business.id}/`,
            data: {
                email: data.email,
                phone: data.phone,
                websiteURL: data.websiteURL,
                addressStringify: JSON.stringify(data.address)
            },
            withCredentials: true
        })
            .then((res) => {
                console.log('register success\n', res.statusText);
                window.setTimeout(() => {
                    location.reload();
                }, 1000);
            })
            .catch((error: Error) => {
                this.props.onFormResponseReceived?.(true);
                this.setState({ isError: true, message: error.message });
                console.log('Error Received:\n', error);
            });
    }

    private async submitForm(parsed: {
        email?: string;
        phone?: string;
        websiteURL?: string;
        addressLine1?: string;
        addressLine2?: string;
        addressCity?: string;
        addressState?: string;
        addressZip?: string;
        addressCountry?: string;
    }) {
        // add loading spinner here
        this.props.onFormSubmit?.(true);

        const address: Address = {
            line1: this.dataUpdate(parsed.addressLine1),
            line2: this.dataUpdate(parsed.addressLine2),
            city: this.dataUpdate(parsed.addressCity),
            state: this.dataUpdate(parsed.addressState),
            zip: this.dataUpdate(parsed.addressZip),
            country: this.dataUpdate(parsed.addressCountry)
        };

        const data: BusinessDTO = {
            email: this.dataUpdate(parsed.email),
            phone: this.dataUpdate(parsed.phone),
            websiteURL: this.dataUpdate(parsed.websiteURL),
            address: address
        };

        await this.submitAPICall(data);
    }

    render() {
        const { business, countries } = this.props;

        return (
            <div className='w-4/5'>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.message}
                        role='alert'
                        aria-live='assertive'
                        className='mb-4'
                    />
                )}

                <Form
                    className='w-full flex flex-col'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        const result = businessContactSchema.safeParse({
                            email: String(rawFormData.get('email') ?? ''),
                            phone: String(rawFormData.get('phone') ?? ''),
                            websiteURL: String(rawFormData.get('websiteURL') ?? ''),
                            addressLine1: String(rawFormData.get('addressLine1') ?? ''),
                            addressLine2: String(rawFormData.get('addressLine2') ?? ''),
                            addressCity: String(rawFormData.get('addressCity') ?? ''),
                            addressState: String(rawFormData.get('addressState') ?? ''),
                            addressZip: String(rawFormData.get('addressZip') ?? ''),
                            addressCountry: String(rawFormData.get('addressCountry') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) });
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        this.submitForm(result.data);
                    }}
                >
                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={this.showFieldValue(business?.email)}
                        errorMessage={this.state.fieldErrors.email}
                        isInvalid={Boolean(this.state.fieldErrors.email)}
                        label='Email'
                        labelPlacement='outside'
                        name='email'
                        placeholder='Enter email address'
                        type='email'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={this.showFieldValue(business?.phone)}
                        errorMessage={this.state.fieldErrors.phone}
                        isInvalid={Boolean(this.state.fieldErrors.phone)}
                        label='Phone'
                        labelPlacement='outside'
                        name='phone'
                        placeholder='Enter phone number'
                        type='tel'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={this.showFieldValue(business?.websiteURL)}
                        errorMessage={this.state.fieldErrors.websiteURL}
                        isInvalid={Boolean(this.state.fieldErrors.websiteURL)}
                        label='Website'
                        labelPlacement='outside'
                        name='websiteURL'
                        placeholder='Enter website URL (https://...)'
                        type='url'
                    />

                    <div className='mt-4'>
                        <h3 className='font-bold text-greenDarkest text-xl mb-4'>Address</h3>

                        <div className='flex flex-col gap-4'>
                            <Input
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={this.showFieldValue(business?.address?.line1)}
                                label='Address Line 1'
                                labelPlacement='outside'
                                name='addressLine1'
                                placeholder='Enter address line 1'
                                type='text'
                            />

                            <Input
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={this.showFieldValue(business?.address?.line2)}
                                label='Address Line 2'
                                labelPlacement='outside'
                                name='addressLine2'
                                placeholder='Enter address line 2 (optional)'
                                type='text'
                            />

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                <Input
                                    classNames={{
                                        label: 'font-bold text-greenDarkest! text-md',
                                        inputWrapper: ['pl-6! py-6!']
                                    }}
                                    defaultValue={this.showFieldValue(business?.address?.city)}
                                    label='City'
                                    labelPlacement='outside'
                                    name='addressCity'
                                    placeholder='Enter city'
                                    type='text'
                                />

                                <Input
                                    classNames={{
                                        label: 'font-bold text-greenDarkest! text-md',
                                        inputWrapper: ['pl-6! py-6!']
                                    }}
                                    defaultValue={this.showFieldValue(business?.address?.state)}
                                    label='State'
                                    labelPlacement='outside'
                                    name='addressState'
                                    placeholder='Enter state'
                                    type='text'
                                />
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                <Input
                                    classNames={{
                                        label: 'font-bold text-greenDarkest! text-md',
                                        inputWrapper: ['pl-6! py-6!']
                                    }}
                                    defaultValue={this.showFieldValue(business?.address?.zip)}
                                    label='Zip Code'
                                    labelPlacement='outside'
                                    name='addressZip'
                                    placeholder='Enter zip code'
                                    type='text'
                                />

                                <CountrySelect
                                    className='md:col-span-2'
                                    countries={countries ?? []}
                                    label='Country'
                                    name='addressCountry'
                                    selectedCountry={business?.address?.country}
                                />
                            </div>
                        </div>
                    </div>

                    <Button
                        className='bg-greenDarkest font-bold mt-6 p-6 text-sandLight text-lg uppercase w-full'
                        type='submit'
                    >
                        Update Business
                    </Button>
                </Form>
            </div>
        );
    }
}
