// NPM Modules
import { Alert, Button, Form, Input, Textarea } from '@heroui/react';
import { businessSEOSchema } from '@mayday-command/utils/schema/BusinessSEO.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import SEOMeta from '@mayday-command/utils/interfaces/SEOMeta.interface';

interface PageProps {
    business: BusinessDTO;
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    fieldErrors: Record<string, string>;
    isError: boolean;
    message: string;
}

export default class BusinessSEOForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            fieldErrors: {},
            isError: false,
            message: ''
        };
    }

    private dataUpdate(value: any) {
        if (value && value.length > 1) {
            return value;
        }
        return null;
    }

    private async updateAPICall(data: any) {
        console.log('Begin update.');
        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/${this.props.business.id}/`,
            data: {
                slug: data.slug,
                seoMetaStringify: JSON.stringify(data.seoMeta)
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
        slug: string;
        seoTitle?: string;
        seoDescription?: string;
        googleMapsURL?: string;
        rssFeedURL?: string;
    }) {
        // add loading spinner here
        this.props.onFormSubmit?.(true);

        const rssFeedURL = parsed.rssFeedURL ?? '';
        const rssArray: string[] = [];
        if (rssFeedURL.length > 0) {
            rssArray.push(rssFeedURL);
        } else {
            rssArray.push('');
        }

        const seoMeta: SEOMeta = {
            title: this.dataUpdate(parsed.seoTitle),
            description: this.dataUpdate(parsed.seoDescription),
            googleMapsURL: this.dataUpdate(parsed.googleMapsURL),
            rssFeedURL: rssArray
        };

        const data = {
            slug: this.dataUpdate(parsed.slug),
            seoMeta: seoMeta
        };

        await this.updateAPICall(data);
    }

    render() {
        const { business } = this.props;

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
                    className='w-full flex flex-col gap-0'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        const result = businessSEOSchema.safeParse({
                            slug: String(rawFormData.get('slug') ?? ''),
                            seoTitle: String(rawFormData.get('seoTitle') ?? ''),
                            seoDescription: String(rawFormData.get('seoDescription') ?? ''),
                            googleMapsURL: String(rawFormData.get('googleMapsURL') ?? ''),
                            rssFeedURL: String(rawFormData.get('rssFeedURL') ?? '')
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
                        isRequired
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.slug}
                        errorMessage={this.state.fieldErrors.slug}
                        isInvalid={Boolean(this.state.fieldErrors.slug)}
                        label='Public Slug'
                        labelPlacement='outside'
                        name='slug'
                        placeholder='Enter public slug'
                        type='text'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.seoMeta?.title}
                        errorMessage={this.state.fieldErrors.seoTitle}
                        isInvalid={Boolean(this.state.fieldErrors.seoTitle)}
                        label='Meta Title (Max Length 48 characters)'
                        labelPlacement='outside'
                        maxLength={48}
                        name='seoTitle'
                        placeholder='Enter meta title'
                        type='text'
                    />

                    <Textarea
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.seoMeta?.description}
                        errorMessage={this.state.fieldErrors.seoDescription}
                        isInvalid={Boolean(this.state.fieldErrors.seoDescription)}
                        label='Meta Description (Max Length 160 characters)'
                        labelPlacement='outside'
                        maxLength={160}
                        maxRows={10}
                        minRows={2}
                        name='seoDescription'
                        placeholder='Enter meta description'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.seoMeta?.googleMapsURL}
                        errorMessage={this.state.fieldErrors.googleMapsURL}
                        isInvalid={Boolean(this.state.fieldErrors.googleMapsURL)}
                        label='Google Maps URL'
                        labelPlacement='outside'
                        name='googleMapsURL'
                        placeholder='Enter Google Maps URL'
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.seoMeta?.rssFeedURL?.[0]}
                        errorMessage={this.state.fieldErrors.rssFeedURL}
                        isInvalid={Boolean(this.state.fieldErrors.rssFeedURL)}
                        label='Blog RSS Feed URL'
                        labelPlacement='outside'
                        name='rssFeedURL'
                        placeholder='Enter RSS feed URL'
                        type='url'
                    />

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
