// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { accountSecuritySchema } from '@mayday-command/utils/schema/AccountSecurity.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import EyeFilledIcon from 'components/atoms/EyeFilledIcon';
import EyeSlashFilledIcon from 'components/atoms/EyeSlashFilledIcon';
import * as React from 'react';

// Custom Modules
import AccountContext from 'utils/context/account.context';
import FormDataAccountSecurityDTO from 'utils/dtos/form-account-security.interface';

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

    private async submitAPICall(data: FormDataAccountSecurityDTO) {
        console.log('Begin update.');
        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/password-change/${data.id}`,
            data: {
                currentPassword: data.currentPassword,
                password: data.password,
                passwordConfirm: data.passwordConfirm
            },
            withCredentials: true
        })
            .then((res) => {
                console.log('register success\n', res.statusText);
                window.setTimeout(() => {
                    location.reload();
                }, 3000);
            })
            .catch((error: any) => {
                // the API says why (e.g. the current password was wrong), which beats axios's generic status text
                const apiMessage = error.response?.data?.message;

                this.props.onFormResponseReceived?.(true);
                this.setState({
                    isError: true,
                    errorMessage: (Array.isArray(apiMessage) ? apiMessage.join(' ') : apiMessage) ?? error.message
                });
                console.log('Error Received:\n', error);
            });
    }

    private async submitForm(data: FormDataAccountSecurityDTO) {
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
                                description={this.state.errorMessage ?? 'Something went wrong.'}
                                role='alert'
                                aria-live='assertive'
                            />
                        )}
                        <Form
                            className='w-full flex flex-col gap-4'
                            onSubmit={(event) => {
                                event.preventDefault();
                                const rawFormData = new FormData(event.currentTarget);
                                const result = accountSecuritySchema.safeParse({
                                    currentPassword: String(rawFormData.get('currentPassword') ?? ''),
                                    password: String(rawFormData.get('password') ?? ''),
                                    passwordConfirm: String(rawFormData.get('passwordConfirm') ?? '')
                                });

                                if (!result.success) {
                                    this.setState({ fieldErrors: flattenZodError(result.error) });
                                    return;
                                }

                                this.setState({ fieldErrors: {} });
                                this.submitForm({ id: context.id, ...result.data });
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
                                        className='focus:outline-solid outline-transparent'
                                        type='button'
                                        onClick={() =>
                                            this.toggleCurrentPasswordVisibility(this.state.showCurrentPassword)
                                        }
                                    >
                                        {this.state.showCurrentPassword ? (
                                            <EyeSlashFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                        ) : (
                                            <EyeFilledIcon classList='text-2xl text-default-400 pointer-events-none' />
                                        )}
                                    </button>
                                }
                                errorMessage={this.state.fieldErrors.currentPassword}
                                isInvalid={Boolean(this.state.fieldErrors.currentPassword)}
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
                                errorMessage={this.state.fieldErrors.password}
                                isInvalid={Boolean(this.state.fieldErrors.password)}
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
                                errorMessage={this.state.fieldErrors.passwordConfirm}
                                isInvalid={Boolean(this.state.fieldErrors.passwordConfirm)}
                                label='New Password Confirmation'
                                labelPlacement='outside'
                                name='passwordConfirm'
                                placeholder='Enter your new password again'
                                type={this.state.showPasswordConfirmation ? 'text' : 'password'}
                            />
                            <Button
                                className='bg-greenDarkest font-bold mt-2 ml-6 p-6 text-sandLight text-lg uppercase w-1/2'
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
