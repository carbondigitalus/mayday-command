// NPM Modules
import React from 'react';
import Head from 'next/head';
import type { AppProps } from 'next/app';
import { Open_Sans, Roboto } from 'next/font/google';
import Router from 'next/router';
import { HeroUIProvider } from '@heroui/react';

// Shared Modules
import { fonts } from '@mayday-command/branding-config';

// Custom Modules
import { generateDefaultSeo } from 'next-seo/pages';
import SEOConfig from '../../seo.config';
import 'assets/style.css';

// Your existing spinner atom
import Spinner from 'components/atoms/spinner.atom';
import { focusMainContent } from 'utils/helpers/focus-main-content';

/** The brand fonts, downloaded at build time and served by the portal itself, so the page asks no other site for them.
 * Next needs each font's family and weight written out here, so a change to `fonts` in `packages/branding-config`
 * has to be made here too. The CSS variables below come from that package. */
const openSans = Open_Sans({ subsets: ['latin'], weight: '400' });
const roboto = Roboto({ subsets: ['latin'], weight: '400' });

type State = {
    routeLoading: boolean;
    initialLoading: boolean;
};

export default class App extends React.Component<AppProps, State> {
    /** Cancels the wait to focus the main content, while one is running. */
    private cancelFocus: () => void = () => undefined;
    /** The path of the page showing, to tell a change of page from a change that stays on it. */
    private path = '';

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

        this.path = window.location.pathname;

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
        this.cancelFocus();
        Router.events.off('routeChangeStart', this.handleStart);
        Router.events.off('routeChangeComplete', this.handleComplete);
        Router.events.off('routeChangeError', this.handleDone);
    }

    /** Ends the spinner, and moves focus to the page's main content, as a browser would after loading a new page. A
     * link that was followed would otherwise keep focus, or lose it to the top of the document. A change that stays on
     * the same page, such as switching a tab (`shallow`) or adding to the query, leaves focus where it is. */
    handleComplete = (url?: string, options?: { shallow?: boolean }) => {
        const path = url?.split(/[?#]/)[0];
        const isSamePage = Boolean(options?.shallow) || path === this.path;

        this.handleDone();

        if (path !== undefined) {
            this.path = path;
        }

        if (!isSamePage) {
            this.cancelFocus();
            this.cancelFocus = focusMainContent();
        }
    };
    /** Follows a HeroUI link through Next's router, so the page changes without a full load and the route events fire. */
    handleNavigate = (href: string) => {
        void Router.push(href);
    };
    handleStart = () => {
        this.cancelFocus();
        this.setState({ routeLoading: true });
    };
    handleDone = () => this.setState({ routeLoading: false });

    render() {
        const { Component, pageProps } = this.props;
        const { routeLoading, initialLoading } = this.state;

        return (
            <HeroUIProvider navigate={this.handleNavigate} validationBehavior='aria'>
                {/** On `:root`, so that overlays rendered outside the page's tree get the fonts too. */}
                <style>{`
                    :root {
                        ${fonts.openSans.variable}: ${openSans.style.fontFamily}, sans-serif;
                        ${fonts.roboto.variable}: ${roboto.style.fontFamily}, sans-serif;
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
