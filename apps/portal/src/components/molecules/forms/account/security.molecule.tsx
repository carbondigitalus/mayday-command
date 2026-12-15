// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { accountSecuritySchema } from '@mayday-command/utils/schema/AccountSecurity.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import EyeFilledIcon from 'components/atoms/icons/eye-filled.atom';
import EyeSlashFilledIcon from 'components/atoms/icons/eye-slash-filled.atom';
import * as React from 'react';

// Custom Modules
import FormDataAccountSecurityDTO from 'utils/dtos/form-account-security.interface';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

// Custom Modules
interface PageProps {
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    showCurrentPassword: boolean;
    showPassword: boolean;
    showPasswordConfirmation: boolean;
}

export default class AccountSecurityForm extends React.Component<PageProps, PageState> {
    constructor(props: any) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            showCurrentPassword: false,
            showPassword: false,
            showPasswordConfirmation: false
        };
    }

    private toggleCurrentPasswordVisibility(showCurrentPassword) {
        if (showCurrentPassword === true) {
            return this.setState({ showCurrentPassword: false });
        }
        return this.setState({ showCurrentPassword: true });
    }

    private togglePasswordVisibility(showPassword) {
        if (showPassword === true) {
            return this.setState({ showPassword: false });
        }
        return this.setState({ showPassword: true });
    }

    private togglePasswordConfirmVisibility(showPassword) {
        if (showPassword === true) {
            return this.setState({ showPasswordConfirmation: false });
        }
        return this.setState({ showPasswordConfirmation: true });
    }

    /** Changes the password of the signed-in account, which the API reads from the session, then reloads. */
    private async submitAPICall(data: FormDataAccountSecurityDTO) {
        await axios<{ data?: { status?: string } }>({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/password-change`,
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
                this.setState({ isError: true, errorMessage: getAPIErrorMessage(error) });
            });
    }

    private async submitForm(data: FormDataAccountSecurityDTO) {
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
                        description={this.state.errorMessage ?? 'Something went wrong.'}
                        role='alert'
                        aria-live='assertive'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = accountSecuritySchema.safeParse({
                            currentPassword: String(rawFormData.get('currentPassword') ?? ''),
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
                        this.submitForm(result.data);
                    }}
                >
                    <Input
                        isRequired
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        endContent={
                            <button
                                aria-label='toggle current password visibility'
                                aria-pressed={this.state.showCurrentPassword}
                                className='focus:outline-solid outline-transparent'
                                type='button'
                                onClick={() => this.toggleCurrentPasswordVisibility(this.state.showCurrentPassword)}
                            >
                                {this.state.showCurrentPassword ? (
                                    <EyeSlashFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                ) : (
                                    <EyeFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                )}
                            </button>
                        }
                        {...fieldErrorProps(this.state.fieldErrors, 'currentPassword')}
                        label='Current Password'
                        labelPlacement='outside'
                        name='currentPassword'
                        placeholder='Enter your current password'
                        type={this.state.showCurrentPassword ? 'text' : 'password'}
                    />
                    <Input
                        isRequired
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        endContent={
                            <button
                                aria-label='toggle password visibility'
                                aria-pressed={this.state.showPassword}
                                className='focus:outline-solid outline-transparent'
                                type='button'
                                onClick={() => this.togglePasswordVisibility(this.state.showPassword)}
                            >
                                {this.state.showPassword ? (
                                    <EyeSlashFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                ) : (
                                    <EyeFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                )}
                            </button>
                        }
                        {...fieldErrorProps(this.state.fieldErrors, 'password')}
                        label='New Password'
                        labelPlacement='outside'
                        name='password'
                        placeholder='Enter your new password'
                        type={this.state.showPassword ? 'text' : 'password'}
                    />
                    <Input
                        isRequired
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        endContent={
                            <button
                                aria-label='toggle password confirmation visibility'
                                aria-pressed={this.state.showPasswordConfirmation}
                                className='focus:outline-solid outline-transparent'
                                type='button'
                                onClick={() =>
                                    this.togglePasswordConfirmVisibility(this.state.showPasswordConfirmation)
                                }
                            >
                                {this.state.showPasswordConfirmation ? (
                                    <EyeSlashFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                ) : (
                                    <EyeFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                )}
                            </button>
                        }
                        {...fieldErrorProps(this.state.fieldErrors, 'passwordConfirm')}
                        label='New Password Confirmation'
                        labelPlacement='outside'
                        name='passwordConfirm'
                        placeholder='Enter your new password again'
                        type={this.state.showPasswordConfirmation ? 'text' : 'password'}
                    />
                    <Button
                        className='bg-greenDarkest font-bold mt-2 ml-6 p-6 text-sandLight text-lg uppercase w-full lg:w-1/2'
                        type='submit'
                    >
                        Submit
                    </Button>
                </Form>
            </div>
        );
    }
}
