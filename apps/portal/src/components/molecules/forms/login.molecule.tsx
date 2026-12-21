// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { loginSchema } from '@mayday-command/utils/schema/Login.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import EyeFilledIcon from 'components/atoms/icons/eye-filled.atom';
import EyeSlashFilledIcon from 'components/atoms/icons/eye-slash-filled.atom';
import FormDataLogin from 'utils/dtos/form-login.interface';
import MFAChallengeDTO from 'utils/dtos/mfa-challenge.interface';
import { getAPIErrorMessage, getRetryAfterSeconds } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

interface PageProps {
    /** Called when the API answers with an error or a second-factor challenge, so the page can drop its spinner. */
    onFormResponseReceived: () => void;
    /** Called when valid credentials are sent, so the page can show its spinner. */
    onFormSubmit: () => void;
    /** Called once the API has issued a session. */
    onLoginSuccess: () => void;
    /** Called instead of `onLoginSuccess` when the password was right but a
     * second factor is due, with the challenge to answer. */
    onMFARequired?: (challenge: MFAChallengeDTO) => void;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    /** When a lockout or throttle ends and the form can be submitted again, as a timestamp. Zero when it isn't locked. */
    retryAvailableAt: number;
    /** Whole seconds left until then, ticked once a second so the button can show it. */
    secondsUntilRetry: number;
    showPassword: boolean;
}

/** The email and password form on the login page. Hands off to the page on success or when a second factor is due,
 * and holds the form through a lockout or throttle with a countdown. */
export default class LoginForm extends React.Component<PageProps, PageState> {
    private countdownInterval?: ReturnType<typeof setInterval>;

    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            retryAvailableAt: 0,
            secondsUntilRetry: 0,
            showPassword: false
        };
    }

    componentDidMount() {
        this.countdownInterval = setInterval(() => this.tickCountdown(), 1000);
    }

    componentWillUnmount() {
        clearInterval(this.countdownInterval);
    }

    /** "14:32" for a wait of 872 seconds. */
    private formatCountdown(seconds: number) {
        return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }

    /** Sends the credentials. A plain login answers with a session (and no `mfaRequired`); a login that needs a
     * second factor answers with an {@link MFAChallengeDTO} instead. */
    private async submitAPICall(data: FormDataLogin) {
        await axios<{ data?: MFAChallengeDTO }>({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/login/`,
            data: data,
            withCredentials: true
        })
            .then((response) => {
                const challenge = response.data?.data;

                /** No session yet: the API wants a second factor before it issues one. */
                if (challenge?.mfaRequired) {
                    this.props.onFormResponseReceived();
                    this.props.onMFARequired?.(challenge);
                    return;
                }

                /** The spinner stays up on success, until the redirect leaves this page. */
                this.props.onLoginSuccess();
            })
            .catch((error) => {
                this.props.onFormResponseReceived();

                /** A lockout or throttle names how long it lasts: hold the form until then. */
                const retryAfterSeconds = error.response?.status === 429 ? getRetryAfterSeconds(error) : undefined;

                this.setState({
                    isError: true,
                    errorMessage: getAPIErrorMessage(error),
                    retryAvailableAt: retryAfterSeconds ? Date.now() + retryAfterSeconds * 1000 : 0,
                    secondsUntilRetry: retryAfterSeconds ?? 0
                });
            });
    }

    private async submitLogin(data: FormDataLogin) {
        this.props.onFormSubmit();

        await this.submitAPICall(data);
    }

    /** Counts down to the end of a lockout, then lets the user try again and clears the lockout message. */
    private tickCountdown() {
        if (!this.state.retryAvailableAt) {
            return;
        }

        const secondsUntilRetry = Math.max(0, Math.ceil((this.state.retryAvailableAt - Date.now()) / 1000));

        if (secondsUntilRetry === 0) {
            this.setState({ errorMessage: '', isError: false, retryAvailableAt: 0, secondsUntilRetry: 0 });
        } else if (secondsUntilRetry !== this.state.secondsUntilRetry) {
            this.setState({ secondsUntilRetry });
        }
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
                        const form = event.currentTarget;
                        const rawFormData = new FormData(form);
                        const result = loginSchema.safeParse({
                            email: String(rawFormData.get('email') ?? ''),
                            password: String(rawFormData.get('password') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) }, () =>
                                focusFirstInvalidField(form)
                            );
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        void this.submitLogin(result.data);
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
                    <Button
                        className='bg-safetyYellow font-bold mt-2 p-6 text-black text-lg uppercase w-full'
                        isDisabled={this.state.secondsUntilRetry > 0}
                        type='submit'
                    >
                        {this.state.secondsUntilRetry > 0
                            ? `Try again in ${this.formatCountdown(this.state.secondsUntilRetry)}`
                            : 'Submit'}
                    </Button>
                </Form>
            </div>
        );
    }
}
