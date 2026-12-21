// NPM Modules
import axios from 'axios';
import Head from 'next/head';
import Router from 'next/router';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import LoginForm from 'components/molecules/forms/login.molecule';
import MFAForm from 'components/molecules/forms/mfa.molecule';
import PublicTemplate from 'components/templates/public.template';
import MFAChallengeDTO from 'utils/dtos/mfa-challenge.interface';

interface PageState {
    /** Prevents SSR/client mismatch by deferring browser-only logic */
    isClient: boolean;
    /** Pending invitation token from the URL, if the user arrived here via
     * the invitation-accept -> register hand-off */
    invitationToken?: string;
    /** Set when the password was right but a second factor is due. The login
     * form gives way to the code form until it is answered or abandoned. Held
     * in state, not the URL, so a refresh simply starts over at the password. */
    mfaChallenge: MFAChallengeDTO | null;
    showSpinner: boolean;
}

/**
 * The portal's login page (`/login`), where `PortalTemplate` sends anyone without a valid session.
 *
 * Authenticates a user and sends them to the portal home page (`/`).
 */
export default class HomePage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            isClient: false,
            mfaChallenge: null,
            showSpinner: false
        };

        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleLoginSuccess = this.handleLoginSuccess.bind(this);
        this.handleMFABack = this.handleMFABack.bind(this);
        this.handleMFARequired = this.handleMFARequired.bind(this);
    }

    /**
     * Once mounted on the client, marks the component as client-side
     * and reads any pending invitation token.
     */
    componentDidMount() {
        this.setState({ isClient: true }, () => {
            this.onLoadGetInvitationToken();
        });
    }

    /**
     * Shows the spinner when the login form is submitted.
     */
    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    /**
     * Hides the spinner when a response is received from the API.
     * Covers both success and error cases.
     */
    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    /**
     * Called when the password was right but the API wants a second factor
     * before it issues a session: swaps the login form for the code form.
     */
    handleMFARequired(mfaChallenge: MFAChallengeDTO) {
        this.setState({ mfaChallenge });
    }

    /**
     * Abandons the code step and returns to the password form.
     */
    handleMFABack() {
        this.setState({ mfaChallenge: null, showSpinner: false });
    }

    /**
     * Called after a successful login response from the API, including once a
     * second-factor code has been accepted.
     *
     * Completes a pending invitation acceptance (if one rode along in the
     * URL), then sends the user to the portal home page.
     */
    async handleLoginSuccess() {
        if (this.state.invitationToken) {
            await this.acceptInvitation(this.state.invitationToken);
        }

        void Router.push('/');
    }

    /**
     * Completes an invitation acceptance now that a session exists.
     *
     * Failures are logged but don't block the redirect — the user is already
     * authenticated at this point, so a stale or already-actioned invite
     * shouldn't strand them on the login page.
     */
    private async acceptInvitation(invitationToken: string) {
        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/accept`,
            data: { invitationToken },
            withCredentials: true
        }).catch((error) => {
            console.log('HomePage-acceptInvitation: Error Received\n', error);
        });
    }

    /**
     * Reads any pending invitation token from the URL on page load.
     *
     * Runs only on the client — `window` is not available during SSR.
     */
    private onLoadGetInvitationToken() {
        if (typeof window === 'undefined') {
            return;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const invitationToken = urlParams.get('invitationToken');

        if (invitationToken) {
            this.setState({ invitationToken });
        }
    }

    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: `Login | ${brand.name}`,
                        canonical: 'https://maydaycommand.com/login',
                        openGraph: { url: 'https://maydaycommand.com/login' }
                    })}
                </Head>
                <PublicTemplate>
                    <Spinner showSpinner={this.state.showSpinner} />
                    <div className='px-1 sm:px-5'>
                        {this.state.mfaChallenge ? (
                            <>
                                <h1 className='font-black leading-none mb-3 text-3xl text-center text-white uppercase sm:text-5xl'>
                                    Verify It&apos;s You
                                </h1>
                                <MFAForm
                                    challenge={this.state.mfaChallenge}
                                    onBack={this.handleMFABack}
                                    onFormResponseReceived={this.handleFormResponseReceived}
                                    onFormSubmit={this.handleFormSubmit}
                                    onLoginSuccess={this.handleLoginSuccess}
                                />
                            </>
                        ) : (
                            <>
                                <h1 className='font-black leading-none mb-3 text-3xl text-center text-white uppercase sm:text-5xl'>
                                    Login
                                </h1>
                                <p className='mb-3 text-center text-white'>Patching You Through...</p>
                                <LoginForm
                                    onFormResponseReceived={this.handleFormResponseReceived}
                                    onFormSubmit={this.handleFormSubmit}
                                    onLoginSuccess={this.handleLoginSuccess}
                                    onMFARequired={this.handleMFARequired}
                                />
                            </>
                        )}
                    </div>
                </PublicTemplate>
            </>
        );
    }
}
