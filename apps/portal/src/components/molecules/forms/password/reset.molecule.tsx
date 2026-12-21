// NPM Modules
import { Alert, Button, Form, Input, Link } from '@heroui/react';
import { resetPasswordSchema } from '@mayday-command/utils/schema/ResetPassword.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import EyeFilledIcon from 'components/atoms/icons/eye-filled.atom';
import EyeSlashFilledIcon from 'components/atoms/icons/eye-slash-filled.atom';
import FormDataPasswordReset from 'utils/dtos/form-password-reset.interface';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

interface PageProps {
    /** Called when the API answers, so the page can drop its spinner. */
    onFormResponseReceived: () => void;
    /** Called when valid passwords are sent, so the page can show its spinner. */
    onFormSubmit: () => void;
    /** The reset token from the password reset email's link. Empty when the link had none. */
    token: string;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    isSuccess: boolean;
    showPassword: boolean;
    showPasswordConfirmation: boolean;
}

/** How long the "Password Updated" notice shows before the redirect. */
const redirectDelayMS = 3000;

/** The reset password form. Sets a new password from the emailed reset token, which also signs the user in. */
export default class PasswordResetForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            isSuccess: false,
            showPassword: false,
            showPasswordConfirmation: false
        };
    }

    /**
     * Sets the new password. The token goes in the body, not the URL, so the API's request logs redact it.
     *
     * A successful reset signs the account in, so the user goes to the dashboard. If the API asks for a second factor
     * instead, they go to login, which can answer it.
     */
    private async submitAPICall(data: FormDataPasswordReset) {
        await axios<{ data?: { mfaRequired?: boolean } }>({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/password-reset`,
            data: { ...data, token: this.props.token },
            withCredentials: true
        })
            .then((response) => {
                const redirectURL = response.data?.data?.mfaRequired ? '/login' : '/';

                this.props.onFormResponseReceived();
                this.setState({ isError: false, isSuccess: true });
                window.setTimeout(() => {
                    void Router.push(redirectURL);
                }, redirectDelayMS);
            })
            .catch((error) => {
                this.props.onFormResponseReceived();
                this.setState({
                    isError: true,
                    errorMessage: getAPIErrorMessage(error)
                });
            });
    }

    private async submitForm(data: FormDataPasswordReset) {
        this.props.onFormSubmit();

        await this.submitAPICall(data);
    }

    private togglePasswordConfirmationVisibility() {
        this.setState((state) => ({ showPasswordConfirmation: !state.showPasswordConfirmation }));
    }

    private togglePasswordVisibility() {
        this.setState((state) => ({ showPassword: !state.showPassword }));
    }

    render() {
        if (!this.props.token) {
            return (
                <div className='flex flex-col gap-4'>
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Incomplete Link'
                        description='This reset link is missing its token. Request a new one.'
                        role='alert'
                    />
                    <Link className='font-bold justify-center text-safetyYellow underline' href='/password/forgot'>
                        Forgot Password
                    </Link>
                </div>
            );
        }

        return (
            <div>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.errorMessage ?? 'Something went wrong.'}
                        role='alert'
                        aria-live='assertive'
                    />
                )}
                {this.state.isSuccess && (
                    <Alert
                        color='success'
                        variant='faded'
                        title='Password Updated'
                        description='Your password has been changed. Signing you in...'
                        role='status'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = resetPasswordSchema.safeParse({
                            password: String(rawFormData.get('password') ?? ''),
                            passwordConfirm: String(rawFormData.get('passwordConfirm') ?? '')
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
                        endContent={
                            <button
                                aria-label='toggle password visibility'
                                aria-pressed={this.state.showPassword}
                                className='focus:outline-solid outline-transparent'
                                type='button'
                                onClick={() => this.togglePasswordVisibility()}
                            >
                                {this.state.showPassword ? (
                                    <EyeSlashFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                ) : (
                                    <EyeFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                )}
                            </button>
                        }
                        {...fieldErrorProps(this.state.fieldErrors, 'password')}
                        label='Password'
                        labelPlacement='outside'
                        name='password'
                        placeholder='Enter your password'
                        type={this.state.showPassword ? 'text' : 'password'}
                    />
                    <Input
                        isRequired
                        classNames={{
                            label: 'text-white!',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        endContent={
                            <button
                                aria-label='toggle password confirmation visibility'
                                aria-pressed={this.state.showPasswordConfirmation}
                                className='focus:outline-solid outline-transparent'
                                type='button'
                                onClick={() => this.togglePasswordConfirmationVisibility()}
                            >
                                {this.state.showPasswordConfirmation ? (
                                    <EyeSlashFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                ) : (
                                    <EyeFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                )}
                            </button>
                        }
                        {...fieldErrorProps(this.state.fieldErrors, 'passwordConfirm')}
                        label='Password Confirmation'
                        labelPlacement='outside'
                        name='passwordConfirm'
                        placeholder='Enter your password'
                        type={this.state.showPasswordConfirmation ? 'text' : 'password'}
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
