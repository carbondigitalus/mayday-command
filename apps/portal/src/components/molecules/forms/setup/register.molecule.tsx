// NPM Modules
import { Alert, Button, Form, Input, Link } from '@heroui/react';
import { registerSchema } from '@mayday-command/utils/schema/Register.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import EyeFilledIcon from 'components/atoms/icons/eye-filled.atom';
import EyeSlashFilledIcon from 'components/atoms/icons/eye-slash-filled.atom';
import FormDataRegister from 'utils/dtos/form-register.interface';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

interface PageProps {
    /** Called when the API answers with an error, so the page can drop its spinner. */
    onFormResponseReceived: () => void;
    /** Called when valid details are sent, so the page can show its spinner. */
    onFormSubmit: () => void;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    /** Whether the API refused because the install already has an admin (409), so the form points to Login. */
    isSetupComplete: boolean;
    showPassword: boolean;
    showPasswordConfirmation: boolean;
}

/** The status the API answers with once the install already has a platform:admin. */
const setupCompleteStatus = 409;

/** The first-run setup form. Creates the install's first account as its platform:admin, which also signs them in,
 * then sends them on to verify their email. */
export default class SetupRegisterForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            isSetupComplete: false,
            showPassword: false,
            showPasswordConfirmation: false
        };
    }

    /**
     * Where to send the admin after setup: `/setup/verify?token=`, since the API refuses every signed-in route until
     * the email is verified. Falls back to Login if the API response somehow omitted the verification token.
     */
    private getPostSetupRedirectURL(emailVerificationToken?: string): string {
        return emailVerificationToken ? `/setup/verify?token=${encodeURIComponent(emailVerificationToken)}` : '/login';
    }

    /** Creates the admin. The API signs them in with a cookie, so the request sends credentials. The spinner stays up
     * on success, until the redirect leaves this page. */
    private async submitAPICall(data: FormDataRegister) {
        await axios<{ data?: { emailVerificationToken?: string } }>({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/setup-admin`,
            data: data,
            withCredentials: true
        })
            .then((response) => {
                Router.push(this.getPostSetupRedirectURL(response.data?.data?.emailVerificationToken));
            })
            .catch((error) => {
                this.props.onFormResponseReceived();
                this.setState({
                    errorMessage: getAPIErrorMessage(error),
                    isError: true,
                    isSetupComplete: error.response?.status === setupCompleteStatus
                });
            });
    }

    private async submitSetup(data: FormDataRegister) {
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
        if (this.state.isSetupComplete) {
            return (
                <div className='flex flex-col gap-4'>
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Setup Complete'
                        description={this.state.errorMessage}
                        role='alert'
                        aria-live='assertive'
                    />
                    <Link className='font-bold justify-center text-safetyYellow underline' href='/login'>
                        Login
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
                        description={this.state.errorMessage}
                        role='alert'
                        aria-live='assertive'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        const result = registerSchema.safeParse({
                            email: String(rawFormData.get('email') ?? ''),
                            firstName: String(rawFormData.get('firstName') ?? ''),
                            lastName: String(rawFormData.get('lastName') ?? ''),
                            password: String(rawFormData.get('password') ?? ''),
                            passwordConfirm: String(rawFormData.get('passwordConfirm') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) });
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        this.submitSetup(result.data);
                    }}
                >
                    <Input
                        isRequired
                        classNames={{
                            label: 'text-white!',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        errorMessage={this.state.fieldErrors.firstName}
                        isInvalid={Boolean(this.state.fieldErrors.firstName)}
                        label='First Name'
                        labelPlacement='outside'
                        name='firstName'
                        placeholder='Enter your first name'
                        type='text'
                    />
                    <Input
                        isRequired
                        classNames={{
                            label: 'text-white!',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        errorMessage={this.state.fieldErrors.lastName}
                        isInvalid={Boolean(this.state.fieldErrors.lastName)}
                        label='Last Name'
                        labelPlacement='outside'
                        name='lastName'
                        placeholder='Enter your last name'
                        type='text'
                    />
                    <Input
                        isRequired
                        classNames={{
                            label: 'text-white!',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        errorMessage={this.state.fieldErrors.email}
                        isInvalid={Boolean(this.state.fieldErrors.email)}
                        label='Email'
                        labelPlacement='outside'
                        name='email'
                        placeholder='Enter your email'
                        type='email'
                    />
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
                        errorMessage={this.state.fieldErrors.password}
                        isInvalid={Boolean(this.state.fieldErrors.password)}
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
                        errorMessage={this.state.fieldErrors.passwordConfirm}
                        isInvalid={Boolean(this.state.fieldErrors.passwordConfirm)}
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
