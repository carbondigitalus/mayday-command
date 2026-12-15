// NPM Modules
import React from 'react';
import Head from 'next/head';
import type { AppProps } from 'next/app';
import { Open_Sans, Roboto } from 'next/font/google';
import Router from 'next/router';
import { HeroUIProvider } from '@heroui/react';

// Custom Modules
import { generateDefaultSeo } from 'next-seo/pages';
import SEOConfig from '../../seo.config';
import 'assets/style.css';

// Your existing spinner atom
import { mainContentID } from 'components/atoms/skip-link.atom';
import Spinner from 'components/atoms/spinner.atom';

/** The brand fonts, downloaded at build time and served by the portal itself, so the page asks no other site for them. */
const openSans = Open_Sans({ subsets: ['latin'], weight: '400' });
const roboto = Roboto({ subsets: ['latin'], weight: '400' });

type State = {
    routeLoading: boolean;
    initialLoading: boolean;
};

export default class App extends React.Component<AppProps, State> {
    state: State = {
        routeLoading: false,
        initialLoading: true
    };

    componentDidMount() {
        // Remove server-rendered splash screen
        document.getElementById('ssr-splash')?.remove();

        // Delay removal of initial loading spinner by one tick
        requestAnimationFrame(() => {
            this.setState({ initialLoading: false });
        });

        // Wire up route change spinner
        Router.events.on('routeChangeStart', this.handleStart);
        Router.events.on('routeChangeComplete', this.handleComplete);
        Router.events.on('routeChangeError', this.handleDone);

        // Dev logs
        if (process.env.NODE_ENV === 'development') {
            console.log('NODE_ENV', process.env.NODE_ENV);
            console.log('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL);
        }
    }

    componentWillUnmount() {
        Router.events.off('routeChangeStart', this.handleStart);
        Router.events.off('routeChangeComplete', this.handleComplete);
        Router.events.off('routeChangeError', this.handleDone);
    }

    /** Ends the spinner, and moves focus to the page's main content, as a browser would after loading a new page. A
     * link that was followed would otherwise keep focus, or lose it to the top of the document. A change that only
     * switches a tab or updates the address (`shallow`) leaves focus where it is. */
    handleComplete = (_url?: string, options?: { shallow?: boolean }) => {
        this.handleDone();

        if (!options?.shallow) {
            /** Two frames on, once the new page has drawn its own main content in place of the old one. */
            requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(mainContentID)?.focus()));
        }
    };
    /** Follows a HeroUI link through Next's router, so the page changes without a full load and the route events fire. */
    handleNavigate = (href: string) => {
        Router.push(href);
    };
    handleStart = () => this.setState({ routeLoading: true });
    handleDone = () => this.setState({ routeLoading: false });

    render() {
        const { Component, pageProps } = this.props;
        const { routeLoading, initialLoading } = this.state;

        return (
            <HeroUIProvider navigate={this.handleNavigate} validationBehavior='aria'>
                {/** On `:root`, so that overlays rendered outside the page's tree get the fonts too. */}
                <style>{`
                    :root {
                        --font-opensans: ${openSans.style.fontFamily}, sans-serif;
                        --font-roboto: ${roboto.style.fontFamily}, sans-serif;
                    }
                `}</style>
                <Head>{generateDefaultSeo(SEOConfig)}</Head>

                {/* Spinner shown during initial load or route transitions */}
                <Spinner showSpinner={initialLoading || routeLoading} />

                <Component {...pageProps} />
            </HeroUIProvider>
        );
    }
}
