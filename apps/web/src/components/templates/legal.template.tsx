// NPM Modules
import React from 'react';

// Custom Modules
import GlobalPageWrapper from '@/components/templates/global.template';

interface PageProps {
    /** The page's sections, each a `LegalSection`. */
    children: React.ReactNode;
    /** The day the page last changed, as `YYYY-MM-DD`. */
    lastUpdated: string;
    /** The page's heading, such as `Privacy Policy`. */
    title: string;
}

/** The layout for the website's legal pages: the site's header and footer around a heading, the date the page last
 * changed, and a column of text sized for reading. */
export default class LegalTemplate extends React.Component<PageProps> {
    render() {
        const { children, lastUpdated, title } = this.props;
        const lastUpdatedText = new Date(`${lastUpdated}T00:00:00Z`).toLocaleDateString('en-US', {
            dateStyle: 'long',
            timeZone: 'UTC'
        });

        return (
            <GlobalPageWrapper>
                <div className='bg-white py-20 w-full'>
                    <div className='max-w-3xl mx-auto px-4'>
                        <h1 className='font-black leading-none mb-4 text-4xl text-black md:text-6xl uppercase'>
                            {title}
                        </h1>
                        <p className='mb-10 text-black'>
                            Last updated: <time dateTime={lastUpdated}>{lastUpdatedText}</time>
                        </p>
                        {children}
                    </div>
                </div>
            </GlobalPageWrapper>
        );
    }
}
