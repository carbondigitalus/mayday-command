// NPM Modules
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import RegisterForm from 'components/molecules/forms/register.molecule';
import PublicTemplate from 'components/templates/public.template';

interface PageState {
    /** Pending invitation token from the URL, if the user arrived here from an invitation. */
    invitationToken?: string;
    /** The invited email address that came with the invitation token. */
    prefillEmail?: string;
    showSpinner: boolean;
}

/** The portal's registration page (`/register`). Creates an account, then sends the user on to verify their email. */
export default class RegisterPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            showSpinner: false
        };

        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
    }

    componentDidMount() {
        this.onLoadGetInvitationParams();
    }

    /** Hides the spinner when the API answers with an error. */
    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    /** Shows the spinner when the form is submitted. */
    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    /**
     * Reads an invitation token (and its associated invited email) from the
     * URL, if present, so the form can prefill/lock the email field and
     * carry the token through to Login once registration succeeds.
     */
    private onLoadGetInvitationParams() {
        if (typeof window === 'undefined') {
            return;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const invitationToken = urlParams.get('invitationToken');

        if (invitationToken) {
            this.setState({
                invitationToken,
                prefillEmail: urlParams.get('email') ?? undefined
            });
        }
    }

    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: `Register | ${brand.name}`,
                        canonical: 'https://maydaycommand.com/register',
                        openGraph: { url: 'https://maydaycommand.com/register' }
                    })}
                </Head>
                <PublicTemplate>
                    <Spinner showSpinner={this.state.showSpinner} />
                    <div className='px-1 sm:px-5'>
                        <h1 className='font-black leading-none mb-3 text-3xl text-center text-white uppercase sm:text-5xl'>
                            Register
                        </h1>
                        <p className='mb-3 text-center text-white'>Join The Channel...</p>
                        <RegisterForm
                            invitationToken={this.state.invitationToken}
                            onFormResponseReceived={this.handleFormResponseReceived}
                            onFormSubmit={this.handleFormSubmit}
                            prefillEmail={this.state.prefillEmail}
                        />
                    </div>
                </PublicTemplate>
            </>
        );
    }
}
