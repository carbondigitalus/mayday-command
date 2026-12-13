// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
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
    /** A pending invitation, carried through to email verification and then login so it can be accepted once a
     * session exists. */
    invitationToken?: string;
    /** Called when the API answers with an error, so the page can drop its spinner. */
    onFormResponseReceived: () => void;
    /** Called when valid details are sent, so the page can show its spinner. */
    onFormSubmit: () => void;
    /** The invited email address. When set, the email field is filled in and locked. */
    prefillEmail?: string;
}

interface PageState {
    email: string;
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    showPassword: boolean;
    showPasswordConfirmation: boolean;
}

/** The account registration form. On success it sends the user on to verify their email. */
export default class RegisterForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            email: props.prefillEmail ?? '',
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            showPassword: false,
            showPasswordConfirmation: false
        };
    }

    /** `prefillEmail` arrives after this form has mounted (the page reads it from the URL in `componentDidMount`,
     * client-side only), so it's copied into the field once it shows up. */
    componentDidUpdate(previousProps: PageProps) {
        if (this.props.prefillEmail && this.props.prefillEmail !== previousProps.prefillEmail) {
            this.setState({ email: this.props.prefillEmail });
        }
    }

    /**
     * Where to send the user after a successful registration: the email
     * verification page (`/verify/email?token=`, the same link the
     * verification email uses), since the welcome email and login both wait on it.
     *
     * Carries the invitation token along when one is present, so the pending
     * grant can be accepted once a session exists. Falls back to Login if the
     * API response somehow omitted the verification token.
     */
    private getPostRegisterRedirectURL(emailVerificationToken?: string): string {
        const invitationQuery = this.props.invitationToken
            ? `invitationToken=${encodeURIComponent(this.props.invitationToken)}`
            : '';

        if (!emailVerificationToken) {
            return invitationQuery ? `/login?${invitationQuery}` : '/login';
        }

        const tokenQuery = `token=${encodeURIComponent(emailVerificationToken)}`;

        return `/verify/email?${[tokenQuery, invitationQuery].filter(Boolean).join('&')}`;
    }

    /** Creates the account. The spinner stays up on success, until the redirect leaves this page. */
    private async submitAPICall(data: FormDataRegister) {
        await axios<{ data?: { emailVerificationToken?: string } }>({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/register/`,
            data: data
        })
            .then((response) => {
                Router.push(this.getPostRegisterRedirectURL(response.data?.data?.emailVerificationToken));
            })
            .catch((error) => {
                this.props.onFormResponseReceived();
                this.setState({
                    isError: true,
                    errorMessage: getAPIErrorMessage(error)
                });
            });
    }

    private async submitRegister(data: FormDataRegister) {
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
                        const rawFormData = new FormData(event.currentTarget);
                        const result = registerSchema.safeParse({
                            email: this.state.email,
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
                        this.submitRegister(result.data);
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
                        isReadOnly={Boolean(this.props.prefillEmail)}
                        isRequired
                        classNames={{
                            description: 'text-white!',
                            inputWrapper: ['pl-6! py-6!'],
                            label: 'text-white!'
                        }}
                        value={this.state.email}
                        onChange={(event) => this.setState({ email: event.target.value })}
                        description={
                            this.props.prefillEmail ? 'This invitation was sent to this email address.' : undefined
                        }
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
