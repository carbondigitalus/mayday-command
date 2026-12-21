// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import MFAMethod from '@mayday-command/utils/enums/MFAMethod.enum';
import { mfaCodeSchema } from '@mayday-command/utils/schema/MFACode.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import FormDataMFA from 'utils/dtos/form-mfa.interface';
import MFAChallengeDTO from 'utils/dtos/mfa-challenge.interface';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

/** How each method tells the user where their code went. A new method adds an entry here. */
const destinationCopy: Record<MFAMethod, (destination: string) => string> = {
    [MFAMethod.Email]: (destination) => `Enter the 6-digit code we emailed to ${destination}.`
};

interface PageProps {
    challenge: MFAChallengeDTO;
    onBack: () => void;
    onFormResponseReceived: any;
    onFormSubmit: any;
    onLoginSuccess: any;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    isResending: boolean;
    resendAvailableAt: number;
    resendNotice: string;
    secondsUntilResend: number;
    token: string;
}

/**
 * The second step of logging in: the user has proven their password and now
 * enters the code that was sent to them. Only a correct code gets them a
 * session; on success the login page's own `onLoginSuccess` takes over, so
 * the invitation accept and the redirect work exactly as they do after a
 * plain login.
 */
export default class MFAForm extends React.Component<PageProps, PageState> {
    private countdownInterval?: ReturnType<typeof setInterval>;

    constructor(props: PageProps) {
        super(props);

        const resendAvailableAt = Date.parse(props.challenge.resendAvailableAt) || 0;

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            isResending: false,
            resendAvailableAt,
            resendNotice: '',
            secondsUntilResend: Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000)),
            token: props.challenge.mfaToken
        };
    }

    componentDidMount() {
        this.countdownInterval = setInterval(() => this.tickCountdown(), 1000);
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

    private async submitAPICall(data: FormDataMFA) {
        await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/mfa/verify`,
            data: data,
            withCredentials: true
        })
            .then(() => {
                // The spinner stays up on success, until the redirect leaves this page.
                this.props.onLoginSuccess?.();
            })
            .catch((error) => {
                this.props.onFormResponseReceived?.(true);
                this.setState({
                    isError: true,
                    errorMessage: getAPIErrorMessage(error)
                });
            });
    }

    private async submitForm(data: FormDataMFA) {
        this.props.onFormSubmit?.(true);
        return await this.submitAPICall(data);
    }

    /**
     * Requests a fresh code. The response carries a new token and when the next
     * resend unlocks; a 429 means the cooldown is still running, so the
     * countdown resumes from the server's figure rather than the client's guess.
     */
    private async handleResend() {
        this.setState({ isResending: true });

        await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/mfa/resend`,
            data: { mfaToken: this.state.token }
        })
            .then((response) => {
                const challenge = response.data?.data;

                this.setState((state) => ({
                    isError: false,
                    resendNotice: 'A new code is on its way. Check your inbox.',
                    token: challenge?.mfaToken ?? state.token
                }));
                this.startCooldown(
                    challenge?.resendAvailableAt ? Date.parse(challenge.resendAvailableAt) : Date.now() + 60000
                );
            })
            .catch((error) => {
                const retryAfterSeconds = error.response?.data?.retryAfterSeconds;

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

    render() {
        return (
            <div>
                <p className='mb-6 text-center text-white'>
                    {destinationCopy[this.props.challenge.method](this.props.challenge.destination)}
                </p>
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
                <Form
                    className='w-full flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = mfaCodeSchema.safeParse({
                            oneTimePasscode: String(rawFormData.get('oneTimePasscode') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) }, () =>
                                focusFirstInvalidField(form)
                            );
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        void this.submitForm({ ...result.data, mfaToken: this.state.token });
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
                    <Button
                        className='bg-transparent font-bold text-white underline w-full'
                        type='button'
                        variant='light'
                        onPress={this.props.onBack}
                    >
                        Back to Login
                    </Button>
                </Form>
            </div>
        );
    }
}
