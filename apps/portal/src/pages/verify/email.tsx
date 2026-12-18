// NPM Modules
import type { GetServerSidePropsContext } from 'next';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import EmailVerifyForm from 'components/molecules/forms/verify/email.molecule';
import PublicTemplate from 'components/templates/public.template';

interface PageProps {
    /** The verification token from `?token=`: the register redirect or the link in the verification email. Empty
     * when the URL has none. */
    token: string;
}

interface PageState {
    /** Pending invitation token from the URL, if the user registered from an invitation. */
    invitationToken?: string;
    showSpinner: boolean;
}

/** Passes the verification token from `?token=` to the page. */
export async function getServerSideProps({ query }: Pick<GetServerSidePropsContext, 'query'>) {
    return {
        props: {
            token: typeof query.token === 'string' ? query.token : ''
        }
    };
}

/** The portal's email verification page (`/verify/email?token=`). Confirms the emailed code, then sends the user to
 * login. Registration lands here, and so does the link in the verification email. */
export default class EmailVerifyPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            showSpinner: false
        };

        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
    }

    componentDidMount() {
        this.onLoadGetInvitationToken();
    }

    /** Hides the spinner when the API answers. */
    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    /** Shows the spinner when the form is submitted. */
    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    /**
     * Reads a pending invitation token from the URL, if present, so it can be
     * carried through to Login once the email is verified. Register appends
     * it when the user signed up from an invitation link.
     */
    private onLoadGetInvitationToken() {
        if (typeof window === 'undefined') {
            return;
        }

        const invitationToken = new URLSearchParams(window.location.search).get('invitationToken');

        if (invitationToken) {
            this.setState({ invitationToken });
        }
    }

    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: `Verify Email | ${brand.name}`,
                        canonical: 'https://maydaycommand.com/verify/email',
                        openGraph: { url: 'https://maydaycommand.com/verify/email' }
                    })}
                </Head>
                <PublicTemplate>
                    <Spinner showSpinner={this.state.showSpinner} />
                    <div className='px-1 sm:px-5'>
                        <h1 className='font-black leading-none mb-3 text-3xl text-center text-white uppercase sm:text-5xl'>
                            Verify Your Email
                        </h1>
                        <p className='mb-3 text-center text-white'>Enter the 6-digit code we sent to your email.</p>
                        <EmailVerifyForm
                            invitationToken={this.state.invitationToken}
                            onFormResponseReceived={this.handleFormResponseReceived}
                            onFormSubmit={this.handleFormSubmit}
                            token={this.props.token}
                        />
                    </div>
                </PublicTemplate>
            </>
        );
    }
}
