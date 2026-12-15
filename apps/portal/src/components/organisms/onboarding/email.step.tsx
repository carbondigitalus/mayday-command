// NPM Modules
import { Alert, Button, Form, Input, ModalBody, ModalHeader } from '@heroui/react';
import { emailVerifySchema } from '@mayday-command/utils/schema/EmailVerify.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';
import OnboardingStepProps from 'utils/interfaces/onboarding-step-props.interface';

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    resendAvailableAt: number;
    resendNotice: string;
    secondsUntilResend: number;
    token: string;
}

/** Step 1: proves the account owns its email address with a 6-digit code.
 * The code is already in their inbox for a new registrant; for an existing
 * account the first `request` call sends one. Requesting is idempotent
 * server-side (a live code is never re-sent), so reloading the Portal can't
 * invalidate the code the user is about to type. */
export default class EmailStep extends React.Component<OnboardingStepProps, PageState> {
    private countdownInterval?: ReturnType<typeof setInterval>;

    constructor(props: OnboardingStepProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            resendAvailableAt: 0,
            resendNotice: '',
            secondsUntilResend: 0,
            token: ''
        };
    }

    componentDidMount() {
        this.countdownInterval = setInterval(() => this.tickCountdown(), 1000);
        this.requestCode();
    }

    componentWillUnmount() {
        clearInterval(this.countdownInterval);
    }

    private tickCountdown() {
        const secondsUntilResend = Math.max(0, Math.ceil((this.state.resendAvailableAt - Date.now()) / 1000));

        if (secondsUntilResend !== this.state.secondsUntilResend) {
            this.setState({ secondsUntilResend });
        }
    }

    private startCooldown(resendAvailableAt: number) {
        this.setState({
            resendAvailableAt,
            secondsUntilResend: Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000))
        });
    }

    private getErrorMessage(error: any): string {
        return error.response?.data?.message ?? error.message ?? 'Something went wrong.';
    }

    /** Asks the API for the challenge behind this session: the token that
     * identifies the account to the public confirm/resend routes, and when
     * the next resend unlocks. */
    private async requestCode() {
        this.props.onBusyChange(true);

        await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/verification/email/request`,
            withCredentials: true
        })
            .then((res) => {
                const challenge = res.data.data;

                this.setState({ token: challenge.emailVerificationToken });
                this.startCooldown(Date.parse(challenge.resendAvailableAt));
            })
            .catch((error) => {
                this.setState({ isError: true, errorMessage: this.getErrorMessage(error) });
            });

        this.props.onBusyChange(false);
    }

    private async submitCode(oneTimePasscode: string) {
        this.props.onBusyChange(true);

        await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/verification/email/confirm`,
            data: { emailVerificationToken: this.state.token, oneTimePasscode }
        })
            .then(async () => {
                this.setState({ isError: false, resendNotice: '' });
                await this.props.onStepComplete();
            })
            .catch((error) => {
                this.setState({ isError: true, errorMessage: this.getErrorMessage(error), resendNotice: '' });
            });

        this.props.onBusyChange(false);
    }

    /** A 429 means the cooldown is still running, so the countdown resumes
     * from the server's figure rather than the client's guess. */
    private async handleResend() {
        this.props.onBusyChange(true);

        await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/verification/email/resend`,
            data: { emailVerificationToken: this.state.token }
        })
            .then((res) => {
                const challenge = res.data.data;

                this.setState({
                    isError: false,
                    resendNotice: 'A new code is on its way. Check your inbox.',
                    token: challenge.emailVerificationToken
                });
                this.startCooldown(Date.parse(challenge.resendAvailableAt));
            })
            .catch((error) => {
                const retryAfterSeconds = error.response?.data?.retryAfterSeconds;

                if (retryAfterSeconds) {
                    this.startCooldown(Date.now() + retryAfterSeconds * 1000);
                }

                this.setState({ isError: true, errorMessage: this.getErrorMessage(error), resendNotice: '' });
            });

        this.props.onBusyChange(false);
    }

    render() {
        return (
            <>
                <ModalHeader>
                    <h3 className='font-bold text-2xl text-greenDarkest'>Verify Your Email</h3>
                </ModalHeader>
                <ModalBody className='pb-8'>
                    <p className='mb-2'>
                        Enter the 6-digit code we sent to <strong>{this.props.account.email}</strong> to continue.
                    </p>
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
                    {this.state.resendNotice && (
                        <Alert
                            color='success'
                            variant='faded'
                            title='Code Sent'
                            description={this.state.resendNotice}
                            role='status'
                        />
                    )}
                    <Form
                        className='flex flex-col gap-4 w-full'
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
                            this.submitCode(result.data.oneTimePasscode);
                        }}
                    >
                        <Input
                            isRequired
                            autoComplete='one-time-code'
                            classNames={{ inputWrapper: ['pl-6! py-6!'] }}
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
                            className='bg-greenDarkest font-bold p-6 text-lg text-sandLight uppercase w-full'
                            isDisabled={!this.state.token}
                            type='submit'
                        >
                            Verify
                        </Button>
                        <Button
                            className='font-bold p-6 text-lg uppercase w-full'
                            isDisabled={!this.state.token || this.state.secondsUntilResend > 0}
                            type='button'
                            variant='bordered'
                            onPress={() => this.handleResend()}
                        >
                            {this.state.secondsUntilResend > 0
                                ? `Resend Code (${this.state.secondsUntilResend}s)`
                                : 'Resend Code'}
                        </Button>
                    </Form>
                    <Button className='self-center' type='button' variant='light' onPress={this.props.onLogout}>
                        Wrong address? Log out
                    </Button>
                </ModalBody>
            </>
        );
    }
}
