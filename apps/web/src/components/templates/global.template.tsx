// NPM Modules
import React from 'react';

// Custom Modules
import SkipLink from '../atoms/skip-link';
import Header from '../organisms/header';
import Footer from '../organisms/footer';

interface PageProps {
    children?: any;
}

/** The `id` of the page's content, which the skip link jumps to. */
const mainID = 'main-content';

export default class GlobalPageWrapper extends React.Component<PageProps> {
    constructor(props: PageProps) {
        super(props);
    }

    render() {
        return (
            <>
                <SkipLink targetID={mainID} />
                <Header />
                <main className='outline-none' id={mainID} tabIndex={-1}>
                    {this.props.children}
                </main>
                <Footer />
            </>
        );
    }
}
