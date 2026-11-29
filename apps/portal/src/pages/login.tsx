// NPM Modules
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

/** Where `PortalTemplate` sends anyone without a valid session. A placeholder until the login form is built; it
 * doesn't use `PortalTemplate` itself, which would redirect back here. */
export default class LoginPage extends React.Component {
    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: 'Login | Mayday Command',
                        canonical: `${process.env.NEXT_PUBLIC_PORTAL_URL}/login`,
                        openGraph: { url: `${process.env.NEXT_PUBLIC_PORTAL_URL}/login` }
                    })}
                </Head>
                <main className='flex flex-col gap-6 items-center justify-center min-h-screen p-6'>
                    <img src='/img/logo/logo-horizontal-black.png' alt='Mayday Command Logo' width={250} />
                    <h1 className='font-bold text-3xl'>Log In</h1>
                    <p>Login is coming soon.</p>
                </main>
            </>
        );
    }
}
