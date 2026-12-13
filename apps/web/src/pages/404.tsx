// NPM Modules
import { Button, Link } from '@heroui/react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import React from 'react';

// Custom Modules
import GlobalPageWrapper from '@/components/templates/global.template';

/** The page for an address the site doesn't have. */
export default class NotFoundPage extends React.Component {
    render() {
        return (
            <GlobalPageWrapper>
                <Head>
                    {generateNextSeo({
                        noindex: true,
                        title: 'Page Not Found | Mayday Command'
                    })}
                </Head>
                <div className='bg-white py-32 w-full'>
                    <div className='max-w-7xl mx-auto px-4'>
                        <h1 className='font-black leading-none mb-6 text-4xl text-black md:text-6xl uppercase'>
                            Page not found
                        </h1>
                        <p className='leading-loose max-w-xl mb-8 text-black'>
                            There is no page at this address. It may have moved, or the link may be mistyped.
                        </p>
                        <Button
                            as={Link}
                            className='bg-safetyYellow font-bold text-black uppercase'
                            href='/'
                            radius='sm'
                            size='lg'
                        >
                            Back to the home page
                        </Button>
                    </div>
                </div>
            </GlobalPageWrapper>
        );
    }
}
