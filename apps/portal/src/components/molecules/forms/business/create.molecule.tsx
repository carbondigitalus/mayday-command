// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { businessCreateSchema } from '@mayday-command/utils/schema/BusinessCreate.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import FormDataCreateByNameDTO from 'utils/dtos/form-createByName.interface';

interface PageProps {
    organization: OrganizationDTO | null;
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
}

export default class BusinessCreateForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false
        };
    }

    private async submitAPICall(data: FormDataCreateByNameDTO) {
        console.log('Begin update.');
        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/${this.props.organization?.id}`,
            data: data,
            withCredentials: true
        })
            .then((res) => {
                console.log('register success\n', res.statusText);
                window.setTimeout(() => {
                    Router.push('/business');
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
                        const rawFormData = new FormData(event.currentTarget);
                        const result = businessCreateSchema.safeParse({
                            name: String(rawFormData.get('name') ?? '')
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
                        errorMessage={this.state.fieldErrors.name}
                        isInvalid={Boolean(this.state.fieldErrors.name)}
                        label='Name'
                        labelPlacement='outside'
                        name='name'
                        placeholder='Enter your business name'
                        type='text'
                    />
                    <Button
                        className='bg-greenDarkest font-bold mt-2 p-6 text-sandLight text-lg uppercase w-1/2'
                        type='submit'
                    >
                        Submit
                    </Button>
                </Form>
            </div>
        );
    }
}
