// NPM Modules
import { Button, Link } from '@heroui/react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import PublicTemplate from 'components/templates/public.template';

/** The page for an address the portal doesn't have (`/404`). Next.js shows it for every unknown route. */
export default class NotFoundPage extends React.Component {
    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: `Page Not Found | ${brand.name}`,
                        noindex: true
                    })}
                </Head>
                <PublicTemplate>
                    <div className='px-1 text-center sm:px-5'>
                        <h1 className='font-black leading-none mb-3 text-3xl text-white uppercase sm:text-5xl'>
                            Page Not Found
                        </h1>
                        <p className='mb-6 text-white'>The page you are looking for does not exist or has moved.</p>
                        <Button
                            as={Link}
                            className='bg-safetyYellow font-bold p-6 text-black text-lg uppercase w-full sm:w-auto'
                            href='/'
                        >
                            Back to the Dashboard
                        </Button>
                    </div>
                </PublicTemplate>
            </>
        );
    }
}
