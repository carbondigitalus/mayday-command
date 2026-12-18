// NPM Modules
import type { GetServerSidePropsContext } from 'next';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import PasswordResetForm from 'components/molecules/forms/password/reset.molecule';
import PublicTemplate from 'components/templates/public.template';

interface PageProps {
    /** The reset token from `?token=`, the link in the password reset email. Empty when the URL has none. */
    token: string;
}

interface PageState {
    showSpinner: boolean;
}

/** Passes the reset token from `?token=` to the page. */
export async function getServerSideProps({ query }: Pick<GetServerSidePropsContext, 'query'>) {
    return {
        props: {
            token: typeof query.token === 'string' ? query.token : ''
        }
    };
}

/** The portal's reset password page (`/password/reset?token=`), where the password reset email links. Sets a new
 * password, which signs the user in. */
export default class PasswordResetPage extends React.Component<PageProps, PageState> {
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
                        title: `Reset Password | ${brand.name}`,
                        canonical: 'https://maydaycommand.com/password/reset',
                        openGraph: { url: 'https://maydaycommand.com/password/reset' }
                    })}
                </Head>
                <PublicTemplate>
                    <Spinner showSpinner={this.state.showSpinner} />
                    <div className='px-1 sm:px-5'>
                        <h1 className='font-black leading-none mb-3 text-3xl text-center text-white uppercase sm:text-5xl'>
                            Password Reset
                        </h1>
                        <p className='mb-3 text-center text-white'>Recalibrating...</p>
                        <PasswordResetForm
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
