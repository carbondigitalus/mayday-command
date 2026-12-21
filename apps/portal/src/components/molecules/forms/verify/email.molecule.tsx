// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { emailVerifySchema } from '@mayday-command/utils/schema/EmailVerify.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import FormDataEmailVerify from 'utils/dtos/form-email-verify.interface';
import { getAPIErrorMessage, getRetryAfterSeconds } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

interface PageProps {
    /** A pending invitation, carried through to login so it can be accepted once a session exists. */
    invitationToken?: string;
    /** Called when the API answers, so the page can drop its spinner. */
    onFormResponseReceived: () => void;
    /** Called when a well-formed code is sent, so the page can show its spinner. */
    onFormSubmit: () => void;
    /** Where to go once the email is verified, for a page whose user is already signed in. Defaults to login. */
    postVerifyURL?: string;
    /** The verification token from the register response or the verification email link. */
    token: string;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    isResending: boolean;
    isSuccess: boolean;
    /** When the next resend unlocks, as a timestamp. Zero when it already has. */
    resendAvailableAt: number;
    resendNotice: string;
    /** Whole seconds left until then, ticked once a second so the resend button can show it. */
    secondsUntilResend: number;
    /** The current verification token. A resend swaps in a fresh one. */
    token: string;
}

/** How long the "Email Verified" notice shows before the redirect. */
const redirectDelayMS = 3000;

/** The email verification form: the six-digit code from the verification email, and a way to send a new one. */
export default class EmailVerifyForm extends React.Component<PageProps, PageState> {
    private countdownInterval?: ReturnType<typeof setInterval>;

    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            isResending: false,
            isSuccess: false,
            resendAvailableAt: 0,
            resendNotice: '',
            secondsUntilResend: 0,
            token: props.token
        };
    }

    componentDidMount() {
        this.countdownInterval = setInterval(() => this.tickCountdown(), 1000);
    }

    componentWillUnmount() {
        clearInterval(this.countdownInterval);
    }

    /**
     * Where to send the user once their email is verified: `postVerifyURL` when the page gives one, otherwise
     * Login. Login carries the invitation token through when one is present, so the pending grant can be accepted
     * once a session exists.
     */
    private getPostVerifyRedirectURL(): string {
        if (this.props.postVerifyURL) {
            return this.props.postVerifyURL;
        }

        return this.props.invitationToken
            ? `/login?invitationToken=${encodeURIComponent(this.props.invitationToken)}`
            : '/login';
    }

    /**
     * Requests a fresh code. The response carries a new token (the old link
     * may have lapsed) and when the next resend unlocks; a 429 means the
     * cooldown is still running, so the countdown is resumed from the server's
     * figure rather than the client's guess.
     */
    private async handleResend() {
        this.setState({ isResending: true });

        await axios<{ data?: { emailVerificationToken?: string; resendAvailableAt?: string } }>({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/verification/email/resend`,
            data: { emailVerificationToken: this.state.token }
        })
            .then((response) => {
                const challenge = response.data?.data;

                this.setState((state) => ({
                    isError: false,
                    resendNotice: 'A new code is on its way. Check your inbox.',
                    token: challenge?.emailVerificationToken ?? state.token
                }));
                this.startCooldown(
                    challenge?.resendAvailableAt ? Date.parse(challenge.resendAvailableAt) : Date.now() + 60000
                );
            })
            .catch((error) => {
                const retryAfterSeconds = getRetryAfterSeconds(error);

                if (retryAfterSeconds) {
                    this.startCooldown(Date.now() + retryAfterSeconds * 1000);
                }

                this.setState({
                    isError: true,
                    errorMessage: getAPIErrorMessage(error),
                    resendNotice: ''
                });
            });

        this.setState({ isResending: false });
    }

    private startCooldown(resendAvailableAt: number) {
        this.setState({
            resendAvailableAt,
            secondsUntilResend: Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000))
        });
    }

    /** Confirms the code. On success it shows the "Email Verified" notice, then redirects the user. */
    private async submitAPICall(data: FormDataEmailVerify) {
        await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/verification/email/confirm`,
            data: data
        })
            .then(() => {
                this.props.onFormResponseReceived();
                this.setState({ isError: false, isSuccess: true, resendNotice: '' });
                window.setTimeout(() => {
                    void Router.push(this.getPostVerifyRedirectURL());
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

    private async submitForm(data: FormDataEmailVerify) {
        this.props.onFormSubmit();

        await this.submitAPICall(data);
    }

    private tickCountdown() {
        const secondsUntilResend = Math.max(0, Math.ceil((this.state.resendAvailableAt - Date.now()) / 1000));

        if (secondsUntilResend !== this.state.secondsUntilResend) {
            this.setState({ secondsUntilResend });
        }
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
                {this.state.resendNotice && (
                    <Alert
                        color='success'
                        variant='faded'
                        title='Code Sent'
                        description={this.state.resendNotice}
                        role='status'
                    />
                )}
                {this.state.isSuccess && (
                    <Alert
                        color='success'
                        variant='faded'
                        title='Email Verified'
                        description='Your email address has been verified. Redirecting...'
                        role='status'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = emailVerifySchema.safeParse({
                            oneTimePasscode: String(rawFormData.get('oneTimePasscode') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) }, () =>
                                focusFirstInvalidField(form)
                            );
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        void this.submitForm({ ...result.data, emailVerificationToken: this.state.token });
                    }}
                >
                    <Input
                        isRequired
                        autoComplete='one-time-code'
                        classNames={{
                            label: 'text-white!',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        {...fieldErrorProps(this.state.fieldErrors, 'oneTimePasscode')}
                        inputMode='numeric'
                        label='6-Digit Code'
                        labelPlacement='outside'
                        maxLength={6}
                        name='oneTimePasscode'
                        placeholder='Enter your code'
                        type='text'
                    />
                    <Button
                        className='bg-safetyYellow font-bold mt-2 p-6 text-black text-lg uppercase w-full'
                        type='submit'
                    >
                        Verify
                    </Button>
                    <Button
                        className='bg-transparent border-safetyYellow border-2 font-bold p-6 text-lg text-safetyYellow uppercase w-full'
                        isDisabled={this.state.isResending || this.state.secondsUntilResend > 0}
                        type='button'
                        onPress={() => this.handleResend()}
                    >
                        {this.state.secondsUntilResend > 0
                            ? `Resend Code (${this.state.secondsUntilResend}s)`
                            : 'Resend Code'}
                    </Button>
                </Form>
            </div>
        );
    }
}
