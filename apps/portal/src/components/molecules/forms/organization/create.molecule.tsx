// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { organizationCreateSchema } from '@mayday-command/utils/schema/OrganizationCreate.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import FormDataCreateByNameDTO from 'utils/dtos/form-createByName.interface';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

interface PageProps {
    onFormResponseReceived: any;
    onFormSubmit: any;
    /** Called after a successful create instead of the default redirect
     * to /organization — e.g. the create modal reloads in place instead. */
    onSuccess?: () => void;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
}

export default class OrganizationCreateForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false
        };
    }

    private async submitAPICall(data: FormDataCreateByNameDTO) {
        console.log('Begin create.');
        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization`,
            data: data,
            withCredentials: true
        })
            .then((res) => {
                console.log('create success\n', res.statusText);
                window.setTimeout(() => {
                    if (this.props.onSuccess) {
                        this.props.onSuccess();
                    } else {
                        Router.push('/organization');
                    }
                }, 1000);
            })
            .catch((error) => {
                this.props.onFormResponseReceived?.(true);
                this.setState({ isError: true, errorMessage: error.message });
                console.log('Error Received:\n', error);
            });
    }

    private async submitForm(data: FormDataCreateByNameDTO) {
        this.props.onFormSubmit?.(true);
        return await this.submitAPICall(data);
    }

    render() {
        return (
            <div>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.errorMessage}
                        role='alert'
                        aria-live='assertive'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-6'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = organizationCreateSchema.safeParse({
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
                        {...fieldErrorProps(this.state.fieldErrors, 'name')}
                        label='Name'
                        labelPlacement='outside'
                        name='name'
                        placeholder='Enter your organization name'
                        type='text'
                    />
                    <Button
                        className='bg-greenDarkest font-bold mt-2 p-6 text-sandLight text-lg uppercase w-full lg:w-1/2'
                        type='submit'
                    >
                        Submit
                    </Button>
                </Form>
            </div>
        );
    }
}
