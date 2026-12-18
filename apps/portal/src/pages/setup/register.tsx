// NPM Modules
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import SetupRegisterForm from 'components/molecules/forms/setup/register.molecule';
import PublicTemplate from 'components/templates/public.template';

interface PageState {
    showSpinner: boolean;
}

/** The portal's first-run setup page (`/setup/register`). Creates the install's first account as its platform:admin,
 * then sends them on to verify their email. The proxy sends every page here until that admin exists, and sends this
 * page to login after. */
export default class SetupRegisterPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            showSpinner: false
        };

        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
    }

    /** Hides the spinner when the API answers with an error. */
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
                        title: `Setup | ${brand.name}`,
                        canonical: 'https://maydaycommand.com/setup/register',
                        openGraph: { url: 'https://maydaycommand.com/setup/register' }
                    })}
                </Head>
                <PublicTemplate>
                    <Spinner showSpinner={this.state.showSpinner} />
                    <div className='px-1 sm:px-5'>
                        <h1 className='font-black leading-none mb-3 text-3xl text-center text-white uppercase sm:text-5xl'>
                            Setup
                        </h1>
                        <p className='mb-3 text-center text-white'>Establishing Command...</p>
                        <SetupRegisterForm
                            onFormResponseReceived={this.handleFormResponseReceived}
                            onFormSubmit={this.handleFormSubmit}
                        />
                    </div>
                </PublicTemplate>
            </>
        );
    }
}
