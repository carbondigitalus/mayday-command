// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { forgotPasswordSchema } from '@mayday-command/utils/schema/ForgotPassword.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import FormDataPasswordForgot from 'utils/dtos/form-password-forgot.interface';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

interface PageProps {
    /** Called when the API answers, so the page can drop its spinner. */
    onFormResponseReceived: () => void;
    /** Called when a valid email is sent, so the page can show its spinner. */
    onFormSubmit: () => void;
}

interface PageState {
    fieldErrors: Record<string, string>;
    isError: boolean;
    isSuccess: boolean;
    /** The API's answer: its confirmation on success, or the error. */
    message: string;
}

/** Shown if the API's confirmation ever comes back without a message. */
const fallbackSuccessMessage = 'If an account exists for that email, please check your inbox for instructions.';

/** The forgot password form. Asks the API to email a password reset link. */
export default class PasswordForgotForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            fieldErrors: {},
            isError: false,
            isSuccess: false,
            message: ''
        };
    }

    /** Requests the reset email. The API answers the same whether or not the email has an account, so the page never
     * reveals which emails are registered. */
    private async submitAPICall(data: FormDataPasswordForgot) {
        await axios<{ data?: { message?: string } }>({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/password-forgot/`,
            data: data
        })
            .then((response) => {
                this.props.onFormResponseReceived();
                this.setState({
                    isError: false,
                    isSuccess: true,
                    message: response.data?.data?.message ?? fallbackSuccessMessage
                });
            })
            .catch((error) => {
                this.props.onFormResponseReceived();
                this.setState({
                    isError: true,
                    isSuccess: false,
                    message: getAPIErrorMessage(error)
                });
            });
    }

    private async submitForm(data: FormDataPasswordForgot) {
        this.props.onFormSubmit();

        await this.submitAPICall(data);
    }

    render() {
        return (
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
                {this.state.isSuccess && (
                    <Alert
                        color='success'
                        variant='faded'
                        title='Check Your Email'
                        description={this.state.message}
                        role='status'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = forgotPasswordSchema.safeParse({
                            email: String(rawFormData.get('email') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) }, () =>
                                focusFirstInvalidField(form)
                            );
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        void this.submitForm(result.data);
                    }}
                >
                    <Input
                        isRequired
                        classNames={{
                            label: 'text-white!',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        {...fieldErrorProps(this.state.fieldErrors, 'email')}
                        label='Email'
                        labelPlacement='outside'
                        name='email'
                        placeholder='Enter your email'
                        type='email'
                    />
                    <Button
                        className='bg-safetyYellow font-bold mt-2 p-6 text-black text-lg uppercase w-full'
                        type='submit'
                    >
                        Submit
                    </Button>
                </Form>
            </div>
        );
    }
}
