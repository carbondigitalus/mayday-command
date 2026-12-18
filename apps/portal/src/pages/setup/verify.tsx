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
    /** The verification token from `?token=`, which the setup form adds when it redirects here. Empty when the URL
     * has none. */
    token: string;
}

interface PageState {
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

/** The first-run setup's email verification page (`/setup/verify?token=`). Setup has already signed the new admin
 * in, so once the code is confirmed they go straight to the dashboard instead of to login. */
export default class SetupVerifyPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            showSpinner: false
        };

        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
    }

    /** Hides the spinner when the API answers. */
    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    /** Shows the spinner when the form is submitted. */
    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: `Verify Setup Email | ${brand.name}`,
                        canonical: 'https://maydaycommand.com/setup/verify',
                        openGraph: { url: 'https://maydaycommand.com/setup/verify' }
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
                            onFormResponseReceived={this.handleFormResponseReceived}
                            onFormSubmit={this.handleFormSubmit}
                            postVerifyURL='/'
                            token={this.props.token}
                        />
                    </div>
                </PublicTemplate>
            </>
        );
    }
}
