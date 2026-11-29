// NPM Modules
import { Alert, Autocomplete, AutocompleteItem, Button, Chip, Form, Input, Textarea } from '@heroui/react';
import { businessServicesSchema } from '@mayday-command/utils/schema/BusinessServices.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import NAICSCode from '@mayday-command/utils/interfaces/NAICSCode.interface';
import OrganizationServices from '@mayday-command/utils/interfaces/OrganizationServices.interface';

interface PageProps {
    business: BusinessDTO;
    naicsCodes: NAICSCode[];
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    isFormValid: boolean;
    services: OrganizationServices[];
    servicesLength: number;
    fieldErrors: Record<string, string>;
    selectedNAICSCodes: string[];
    selectedNAICSObjects: NAICSCode[];
    isError: boolean;
    message: string;
}

export default class BusinessServicesForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        // Get initially selected NAICS codes
        const initialNAICSCodes = props.business.industryCodeNAICS.map((code) => code.toString());
        const initialSelectedNAICSObjects = props.naicsCodes.filter((naicsCode) =>
            props.business.industryCodeNAICS.includes(naicsCode.code)
        );

        this.state = {
            isFormValid: true,
            services: this.props.business.services,
            servicesLength: this.props.business.services.length,
            fieldErrors: {},
            selectedNAICSCodes: initialNAICSCodes,
            selectedNAICSObjects: initialSelectedNAICSObjects,
            isError: false,
            message: ''
        };

        this.handleAddService = this.handleAddService.bind(this);
        this.handleDeleteService = this.handleDeleteService.bind(this);
        this.handleURLChange = this.handleURLChange.bind(this);
        this.addNAICSCode = this.addNAICSCode.bind(this);
        this.removeNAICSCode = this.removeNAICSCode.bind(this);
    }

    private handleAddService() {
        const newServices = [...this.state.services, { name: '', price: 0, description: '', pageURL: '' }];
        this.setState({
            services: newServices,
            servicesLength: newServices.length
        });
    }

    private handleDeleteService(index: number) {
        const newServices = [...this.state.services];
        newServices.splice(index, 1);
        this.setState({
            services: newServices,
            servicesLength: newServices.length
        });
    }

    private handleURLChange(index: number, value: string) {
        const newServices = [...this.state.services];
        newServices[index] = {
            ...newServices[index],
            pageURL: value
        };

        this.setState({ services: newServices });
    }

    private addNAICSCode(codeId: string) {
        // Prevent adding if already selected or if at limit
        if (this.state.selectedNAICSCodes.includes(codeId) || this.state.selectedNAICSCodes.length >= 10) {
            return;
        }

        const naicsCode = this.getAvailableNAICSCodes().find((code) => code.code.toString() === codeId);
        if (naicsCode) {
            this.setState((prevState) => ({
                selectedNAICSCodes: [...prevState.selectedNAICSCodes, codeId],
                selectedNAICSObjects: [...prevState.selectedNAICSObjects, naicsCode]
            }));
        }
    }

    private removeNAICSCode(codeId: string) {
        this.setState((prevState) => ({
            selectedNAICSCodes: prevState.selectedNAICSCodes.filter((id) => id !== codeId),
            selectedNAICSObjects: prevState.selectedNAICSObjects.filter((code) => code.code.toString() !== codeId)
        }));
    }

    private getAvailableNAICSCodes() {
        return this.props.naicsCodes.filter(
            (naicsCode) => !this.state.selectedNAICSCodes.includes(naicsCode.code.toString())
        );
    }

    private showFieldValue(field: any) {
        if (field === null) {
            return '';
        }
        return field;
    }

    private async updateAPICall(data: BusinessDTO) {
        console.log('Begin update.');
        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/${this.props.business.id}/`,
            data: {
                servicesStringify: JSON.stringify(data.services),
                industryCodeNAICSStringify: JSON.stringify(data.industryCodeNAICS)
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

    private async submitForm(formData: FormData) {
        this.props.onFormSubmit?.(true);

        // Build services array from form data and state
        const services = this.state.services.map((service, index) => ({
            name: String(formData.get(`serviceName${index}`) ?? ''),
            description: String(formData.get(`serviceDescription${index}`) ?? ''),
            price: Number(formData.get(`servicePrice${index}`) ?? 0),
            pageURL: String(formData.get(`servicePageURL${index}`) ?? '')
        }));

        // Convert selected NAICS codes to numbers
        const industryCodeNAICS = this.state.selectedNAICSCodes.map((code) => Number(code));

        const result = businessServicesSchema.safeParse({ services, industryCodeNAICS });

        if (!result.success) {
            this.setState({ fieldErrors: flattenZodError(result.error) });
            this.props.onFormResponseReceived?.(true);
            return;
        }

        this.setState({ fieldErrors: {} });
        const data: BusinessDTO = {
            industryCodeNAICS: result.data.industryCodeNAICS,
            services: result.data.services as OrganizationServices[]
        };

        return await this.updateAPICall(data);
    }

    render() {
        const availableNAICSCodes = this.getAvailableNAICSCodes();
        const canAddMore = this.state.selectedNAICSCodes.length < 10;

        return (
            <div className='w-full'>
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

                <div className='mb-6'>
                    <Button
                        className='bg-greenDarkest font-bold p-4 text-sandLight text-md uppercase mb-4'
                        onPress={this.handleAddService}
                    >
                        Add Service
                    </Button>
                    <div className='text-sm text-gray-600'>
                        <p>Add Service: Will add a new service item to the end of your list.</p>
                        <p>Delete Service: Will remove each item from your list.</p>
                        <p>Click &apos;Update Business&apos; to save any changes.</p>
                    </div>
                </div>

                <Form
                    className='w-full flex flex-col gap-0'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        this.submitForm(rawFormData);
                    }}
                >
                    {this.state.services?.map((service: OrganizationServices, index: number) => (
                        <div
                            key={`service-index-${index}`}
                            className='mb-8 py-4 border border-gray-200 rounded-lg w-full'
                        >
                            <h3 className='font-bold text-greenDarkest text-lg mb-4'>Service Item: {index + 1}</h3>

                            <Input
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={this.showFieldValue(service.name)}
                                label='Name'
                                labelPlacement='outside'
                                name={`serviceName${index}`}
                                placeholder='Enter service name'
                                type='text'
                            />

                            <Input
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={this.showFieldValue(service.pageURL)}
                                errorMessage={this.state.fieldErrors[`services.${index}.pageURL`]}
                                isInvalid={Boolean(this.state.fieldErrors[`services.${index}.pageURL`])}
                                label='Website Service Page URL'
                                labelPlacement='outside'
                                name={`servicePageURL${index}`}
                                placeholder='https://example.com/service-page'
                                type='url'
                                onValueChange={(value) => this.handleURLChange(index, value)}
                            />

                            <Input
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={this.showFieldValue(service.price)}
                                errorMessage={this.state.fieldErrors[`services.${index}.price`]}
                                isInvalid={Boolean(this.state.fieldErrors[`services.${index}.price`])}
                                label='Price'
                                labelPlacement='outside'
                                name={`servicePrice${index}`}
                                placeholder='0.00'
                                type='text'
                            />

                            <Textarea
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={this.showFieldValue(service.description)}
                                label='Description'
                                labelPlacement='outside'
                                maxRows={10}
                                minRows={2}
                                name={`serviceDescription${index}`}
                                placeholder='Enter service description'
                            />

                            <Button
                                className='bg-red-600 hover:bg-red-700 font-bold mt-4 p-4 text-white text-md uppercase'
                                onPress={() => this.handleDeleteService(index)}
                            >
                                Delete Service
                            </Button>
                        </div>
                    ))}

                    <div className='mt-8 w-full'>
                        <div className='mb-2'>
                            <h3 className='font-bold text-greenDarkest text-xl mb-1'>NAICS Codes</h3>
                            <p className='text-greenDarkest text-sm'>
                                {this.state.selectedNAICSCodes.length}/10 codes selected
                            </p>
                        </div>

                        {/* Selected NAICS Codes Display */}
                        {this.state.selectedNAICSObjects.length > 0 && (
                            <div className='bg-greenLightest border border-greenDarkest mb-4 p-4 rounded-lg'>
                                <p className='font-bold mb-2 text-greenDarkest text-sm'>Selected NAICS Codes:</p>
                                <div className='flex flex-wrap gap-2'>
                                    {this.state.selectedNAICSObjects.map((naicsCode) => (
                                        <Chip
                                            key={naicsCode.code}
                                            onClose={() => this.removeNAICSCode(naicsCode.code.toString())}
                                            variant='flat'
                                            color='primary'
                                            className='bg-greenDarkest text-white'
                                        >
                                            {naicsCode.code}: {naicsCode.title}
                                        </Chip>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Add NAICS Code Field */}
                        {canAddMore && availableNAICSCodes.length > 0 && (
                            <Autocomplete
                                className='w-full'
                                classNames={{ listboxWrapper: 'search-select-list' }}
                                defaultItems={availableNAICSCodes}
                                inputProps={{ classNames: { label: 'font-bold text-greenDarkest! text-md' } }}
                                label='Add NAICS Code'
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
                                placeholder='Search and select a NAICS code to add'
                                scrollShadowProps={{ hideScrollBar: false }}
                                onSelectionChange={(key) => {
                                    if (key) {
                                        this.addNAICSCode(key as string);
                                        // Force clear the autocomplete after selection
                                        setTimeout(() => {
                                            const autocompleteInput = document.querySelector('[data-slot="input"]');
                                            if (autocompleteInput) {
                                                autocompleteInput.textContent = '';
                                            }
                                        }, 100);
                                    }
                                }}
                            >
                                {(naicsCode) => (
                                    <AutocompleteItem
                                        key={naicsCode.code.toString()}
                                        textValue={`${naicsCode.code}: ${naicsCode.title}`}
                                    >
                                        {naicsCode.code}: {naicsCode.title}
                                    </AutocompleteItem>
                                )}
                            </Autocomplete>
                        )}

                        {!canAddMore && (
                            <p className='text-sm text-orange-600 mt-2'>
                                Maximum of 10 codes reached. Remove a code to add another.
                            </p>
                        )}

                        {availableNAICSCodes.length === 0 && canAddMore && (
                            <p className='text-sm text-gray-500 mt-2'>All available NAICS codes have been selected.</p>
                        )}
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
