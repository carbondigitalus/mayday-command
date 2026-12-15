// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { accountDetailsSchema } from '@mayday-command/utils/schema/AccountDetails.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountContext from 'utils/context/account.context';
import FormDataAccountDetailsDTO from 'utils/dtos/form-account-detailts.interface';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

interface PageProps {
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    fieldErrors: Record<string, string>;
    isError: boolean;
    message: string;
}

export default class AccountDetailsForm extends React.Component<PageProps, PageState> {
    static contextType = AccountContext;

    constructor(props: PageProps) {
        super(props);

        this.state = {
            fieldErrors: {},
            isError: false,
            message: ''
        };
    }

    /** Saves the names, then reloads so the portal shows them. */
    private async submitAPICall(data: FormDataAccountDetailsDTO) {
        await axios<{ data?: AccountDTO }>({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/update`,
            data: data,
            withCredentials: true
        })
            .then(() => {
                window.setTimeout(() => {
                    location.reload();
                }, 3000);
            })
            .catch((error) => {
                this.props.onFormResponseReceived?.(true);
                this.setState({ isError: true, message: getAPIErrorMessage(error) });
            });
    }

    private async submitForm(data: FormDataAccountDetailsDTO) {
        // add loading spinner here
        this.props.onFormSubmit?.(true);

        return await this.submitAPICall(data);
    }

    render() {
        return (
            <AccountContext.Consumer>
                {(context) => (
                    <div>
                        {this.state.isError && (
                            <Alert
                                color='danger'
                                variant='faded'
                                title='Error Received'
                                description={this.state.message}
                                role='alert'
                                aria-live='assertive'
                            />
                        )}
                        <Form
                            className='w-full flex flex-col gap-0'
                            onSubmit={(event) => {
                                event.preventDefault();
                                const form = event.currentTarget;
                                const rawFormData = new FormData(form);
                                const result = accountDetailsSchema.safeParse({
                                    firstName: String(rawFormData.get('firstName') ?? ''),
                                    lastName: String(rawFormData.get('lastName') ?? '')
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
                                defaultValue={context.firstName}
                                {...fieldErrorProps(this.state.fieldErrors, 'firstName')}
                                label='First Name'
                                labelPlacement='outside'
                                name='firstName'
                                placeholder='Enter your first name'
                                type='text'
                            />
                            <Input
                                isRequired
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={context.lastName}
                                {...fieldErrorProps(this.state.fieldErrors, 'lastName')}
                                label='Last Name'
                                labelPlacement='outside'
                                name='lastName'
                                placeholder='Enter your last name'
                                type='text'
                            />
                            <Input
                                isDisabled
                                isRequired
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={context.email}
                                label='Email'
                                labelPlacement='outside'
                                name='email'
                                type='email'
                            />
                            <p className='mb-6 ml-6 text-sm'>
                                Please submit a support ticket to change your email address.
                            </p>
                            <Button
                                className='bg-greenDarkest font-bold mt-2 ml-5 p-6 text-sandLight text-lg uppercase w-full lg:w-1/2'
                                type='submit'
                            >
                                Submit
                            </Button>
                        </Form>
                    </div>
                )}
            </AccountContext.Consumer>
        );
    }
}
