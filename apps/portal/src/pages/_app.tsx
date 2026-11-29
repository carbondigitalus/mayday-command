// NPM Modules
import React from 'react';
import Head from 'next/head';
import type { AppProps } from 'next/app';
import Router from 'next/router';
import { HeroUIProvider } from '@heroui/react';

// Custom Modules
import { generateDefaultSeo } from 'next-seo/pages';
import SEOConfig from '../../seo.config';
import 'assets/style.css';

// Your existing spinner atom
import Spinner from 'components/atoms/Spinner';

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
        Router.events.on('routeChangeComplete', this.handleDone);
        Router.events.on('routeChangeError', this.handleDone);

        // Dev logs
        if (process.env.NODE_ENV === 'development') {
            console.log('NODE_ENV', process.env.NODE_ENV);
            console.log('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL);
            console.log('NEXT_PUBLIC_STORAGE_URL_FILES', process.env.NEXT_PUBLIC_STORAGE_URL_FILES);
            console.log('NEXT_PUBLIC_STORAGE_URL_UPLOADS', process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS);
            console.log('NEXT_PUBLIC_STORAGE_URL_WIDGET', process.env.NEXT_PUBLIC_STORAGE_URL_WIDGET);
        }
    }

    componentWillUnmount() {
        Router.events.off('routeChangeStart', this.handleStart);
        Router.events.off('routeChangeComplete', this.handleDone);
        Router.events.off('routeChangeError', this.handleDone);
    }

    handleStart = () => this.setState({ routeLoading: true });
    handleDone = () => this.setState({ routeLoading: false });

    render() {
        const { Component, pageProps } = this.props;
        const { routeLoading, initialLoading } = this.state;

        return (
            <HeroUIProvider>
                <Head>{generateDefaultSeo(SEOConfig)}</Head>

                {/* Spinner shown during initial load or route transitions */}
                <Spinner showSpinner={initialLoading || routeLoading} />

                <Component {...pageProps} />
            </HeroUIProvider>
        );
    }
}
