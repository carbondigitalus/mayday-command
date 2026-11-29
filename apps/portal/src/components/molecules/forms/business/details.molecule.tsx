// NPM Modules
import { Alert, Autocomplete, AutocompleteItem, Button, Chip, Form, Input, Textarea } from '@heroui/react';
import { businessDetailsSchema } from '@mayday-command/utils/schema/BusinessDetails.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import BusinessCategory from 'utils/interfaces/business-category.interface';

interface PageProps {
    business: BusinessDTO;
    categories: BusinessCategory[];
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    categoryList: string[];
    selectedCategories: BusinessCategory[];
    fieldErrors: Record<string, string>;
    isError: boolean;
    message: string;
}

export default class BusinessDetailsForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        // Get initially selected categories
        const initialCategoryIds = props.business.categoryList || [];
        const initialSelectedCategories = props.categories.filter((cat) => initialCategoryIds.includes(cat.id));

        this.state = {
            categoryList: initialCategoryIds,
            selectedCategories: initialSelectedCategories,
            fieldErrors: {},
            isError: false,
            message: ''
        };

        this.addCategory = this.addCategory.bind(this);
        this.removeCategory = this.removeCategory.bind(this);
    }

    private dataUpdate(value: any) {
        if (value.length > 1) {
            return value;
        }
        return null;
    }

    private addCategory(categoryId: string) {
        // Prevent adding if already selected or if at limit
        if (this.state.categoryList.includes(categoryId) || this.state.categoryList.length >= 10) {
            return;
        }

        const category = this.getAvailableCategories().find((cat) => cat.id === categoryId);
        if (category) {
            this.setState((prevState) => ({
                categoryList: [...prevState.categoryList, categoryId],
                selectedCategories: [...prevState.selectedCategories, category]
            }));
        }
    }

    private removeCategory(categoryId: string) {
        this.setState((prevState) => ({
            categoryList: prevState.categoryList.filter((id) => id !== categoryId),
            selectedCategories: prevState.selectedCategories.filter((cat) => cat.id !== categoryId)
        }));
    }

    private getAvailableCategories() {
        // Filter out NPO category and already selected categories
        const npoId = 'b2657c9b-90f0-4631-acef-06b5a28b63b5';
        return this.props.categories.filter(
            (category) => category.id !== npoId && !this.state.categoryList.includes(category.id)
        );
    }

    private async submitAPICall(data: BusinessDTO) {
        console.log('BusinessDetailsForm.updateAPICall: Begin');
        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/${this.props.business.id}/`,
            data: {
                name: data.name,
                description: data.description,
                categoryStringify: JSON.stringify(data.categoryList)
            },
            withCredentials: true
        })
            .then((res) => {
                console.log('update success\n', res.statusText);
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

    private async submitForm(data: BusinessDTO) {
        // add loading spinner here
        this.props.onFormSubmit?.(true);
        return await this.submitAPICall(data);
    }

    render() {
        const { business } = this.props;
        const availableCategories = this.getAvailableCategories();
        const canAddMore = this.state.categoryList.length < 10;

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
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        const result = businessDetailsSchema.safeParse({
                            name: String(rawFormData.get('name') ?? ''),
                            description: String(rawFormData.get('description') ?? ''),
                            categoryList: this.state.categoryList
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) });
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        const formData: BusinessDTO = {
                            name: this.dataUpdate(result.data.name),
                            description: this.dataUpdate(result.data.description ?? ''),
                            categoryList: result.data.categoryList
                        };

                        this.submitForm(formData);
                    }}
                >
                    <Input
                        isRequired
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.name}
                        errorMessage={this.state.fieldErrors.name}
                        isInvalid={Boolean(this.state.fieldErrors.name)}
                        label='Name'
                        labelPlacement='outside'
                        name='name'
                        placeholder='Enter business name'
                        type='text'
                    />

                    <Textarea
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.description}
                        label='Description'
                        labelPlacement='outside'
                        name='description'
                        placeholder='Enter business description'
                        minRows={2}
                        maxRows={10}
                    />

                    <div className='w-full'>
                        <div className='mb-2'>
                            <h3 className='font-bold text-greenDarkest text-md mb-1'>Categories</h3>
                            <p className='text-greenDarkest text-sm'>
                                {this.state.categoryList.length}/10 categories selected
                            </p>
                        </div>

                        {/* Selected Categories Display */}
                        {this.state.selectedCategories.length > 0 && (
                            <div className='bg-greenLightest border border-greenDarkest mb-4 p-4 rounded-lg'>
                                <p className='font-bold mb-2 text-greenDarkest text-sm'>Selected Categories:</p>
                                <div className='flex flex-wrap gap-2'>
                                    {this.state.selectedCategories.map((category) => (
                                        <Chip
                                            key={category.id}
                                            onClose={() => this.removeCategory(category.id)}
                                            variant='flat'
                                            color='primary'
                                            className='bg-greenDarkest text-white'
                                        >
                                            {category.name}
                                        </Chip>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Add Category Field */}
                        {canAddMore && availableCategories.length > 0 && (
                            <Autocomplete
                                className='w-full'
                                classNames={{ listboxWrapper: 'search-select-list' }}
                                inputProps={{ classNames: { label: 'font-bold text-greenDarkest! text-md' } }}
                                defaultItems={availableCategories}
                                label='Add Category'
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
                                placeholder='Search and select a category to add'
                                scrollShadowProps={{ hideScrollBar: false }}
                                onSelectionChange={(key) => {
                                    if (key) {
                                        this.addCategory(key as string);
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
                                {(category) => <AutocompleteItem key={category.id}>{category.name}</AutocompleteItem>}
                            </Autocomplete>
                        )}

                        {!canAddMore && (
                            <p className='text-sm text-orange-600 mt-2'>
                                Maximum of 10 categories reached. Remove a category to add another.
                            </p>
                        )}

                        {availableCategories.length === 0 && canAddMore && (
                            <p className='text-sm text-gray-500 mt-2'>All available categories have been selected.</p>
                        )}
                    </div>

                    <Button
                        className='bg-greenDarkest font-bold mt-2 p-6 text-sandLight text-lg uppercase w-full'
                        type='submit'
                    >
                        Update Business
                    </Button>
                </Form>
            </div>
        );
    }
}
