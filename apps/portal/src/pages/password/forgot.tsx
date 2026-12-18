// NPM Modules
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import PasswordForgotForm from 'components/molecules/forms/password/forgot.molecule';
import PublicTemplate from 'components/templates/public.template';

interface PageState {
    showSpinner: boolean;
}

/** The portal's forgot password page (`/password/forgot`). Requests an email with a link to reset the password. */
export default class PasswordForgotPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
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
                        title: `Forgot Password | ${brand.name}`,
                        canonical: 'https://maydaycommand.com/password/forgot',
                        openGraph: { url: 'https://maydaycommand.com/password/forgot' }
                    })}
                </Head>
                <PublicTemplate>
                    <Spinner showSpinner={this.state.showSpinner} />
                    <div className='px-1 sm:px-5'>
                        <h1 className='font-black leading-none mb-3 text-3xl text-center text-white uppercase sm:text-5xl'>
                            Forgot Password
                        </h1>
                        <p className='mb-3 text-center text-white'>Reestablishing Contact...</p>
                        <PasswordForgotForm
                            onFormResponseReceived={this.handleFormResponseReceived}
                            onFormSubmit={this.handleFormSubmit}
                        />
                    </div>
                </PublicTemplate>
            </>
        );
    }
}
