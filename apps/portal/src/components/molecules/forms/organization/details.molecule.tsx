// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { organizationDetailsSchema } from '@mayday-command/utils/schema/OrganizationDetails.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

interface PageProps {
    isEditable: boolean;
    onFormResponseReceived: any;
    onFormSubmit: any;
    organization: OrganizationDTO;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
}

export default class OrganizationDetailsForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false
        };
    }

    private async submitAPICall(data: { name: string }) {
        console.log('OrganizationDetailsForm.submitAPICall: Begin');
        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization/${this.props.organization.id}`,
            data,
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
                this.setState({ isError: true, errorMessage: error.message });
                console.log('Error Received:\n', error);
            });
    }

    private async submitForm(data: { name: string }) {
        this.props.onFormSubmit?.(true);
        return await this.submitAPICall(data);
    }

    render() {
        const { isEditable, organization } = this.props;

        if (!isEditable) {
            return (
                <div className='lg:w-4/5 w-full'>
                    <Form className='w-full flex flex-col gap-4'>
                        <Input
                            isDisabled
                            classNames={{
                                label: 'font-bold text-greenDarkest! text-md',
                                inputWrapper: ['pl-6! py-6!']
                            }}
                            defaultValue={organization?.name}
                            label='Name'
                            labelPlacement='outside'
                            type='text'
                        />
                    </Form>
                </div>
            );
        }

        return (
            <div className='lg:w-4/5 w-full'>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.errorMessage}
                        role='alert'
                        aria-live='assertive'
                        className='mb-4'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = organizationDetailsSchema.safeParse({
                            name: String(rawFormData.get('name') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) }, () =>
                                focusFirstInvalidField(form)
                            );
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
                        defaultValue={organization?.name}
                        {...fieldErrorProps(this.state.fieldErrors, 'name')}
                        label='Name'
                        labelPlacement='outside'
                        name='name'
                        placeholder='Enter organization name'
                        type='text'
                    />
                    <Button
                        className='bg-greenDarkest font-bold mt-2 p-6 text-sandLight text-lg uppercase w-full'
                        type='submit'
                    >
                        Update Organization
                    </Button>
                </Form>
            </div>
        );
    }
}
