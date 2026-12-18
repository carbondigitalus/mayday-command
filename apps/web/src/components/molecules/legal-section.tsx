// NPM Modules
import React from 'react';

interface PageProps {
    /** The section's text. Use `<p>` for each paragraph. */
    children: React.ReactNode;
    /** The section's heading. */
    heading: string;
}

/** One titled section of a legal page. The heading names the section, so a screen reader can jump between them. */
export default class LegalSection extends React.Component<PageProps> {
    render() {
        const { children, heading } = this.props;
        const headingID = `${heading.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-heading`;

        return (
            <section aria-labelledby={headingID} className='mb-10'>
                <h2 id={headingID} className='font-bold mb-3 text-2xl text-black'>
                    {heading}
                </h2>
                {children}
            </section>
        );
    }
}
