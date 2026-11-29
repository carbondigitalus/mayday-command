// NPM Modules
import React from 'react';
import { Html, Head, Main, NextScript } from 'next/document';
import Script from 'next/script';

// Custom Modules
import { BreadcrumbJsonLd, ImageJsonLd, OrganizationJsonLd } from 'next-seo';

export default class Document extends React.Component {
    render() {
        return (
            <Html lang='en'>
                <BreadcrumbJsonLd
                    items={[
                        {
                            name: 'Home',
                            item: 'https://veterandb.com'
                        }
                    ]}
                />
                <ImageJsonLd
                    images={[
                        {
                            contentUrl: `${process.env.NEXT_PUBLIC_STORAGE_URL_FILES}/logo-green.png`,
                            creator: {
                                '@type': 'Organization',
                                'name': 'Veteran Database'
                            },
                            creditText: 'Veteran Database',
                            copyrightNotice: '© Veteran Database',
                            license: 'https://veterandb.com/legal/terms-conditions'
                        }
                    ]}
                />
                <OrganizationJsonLd
                    type='Organization'
                    logo={`${process.env.NEXT_PUBLIC_STORAGE_URL_FILES}/logo-green.png`}
                    legalName='Veteran Database'
                    name='Veteran Database'
                    address={{
                        streetAddress: '2436 Saddleridge Dr.',
                        addressLocality: 'Midway Park',
                        addressRegion: 'NC',
                        postalCode: '28544',
                        addressCountry: 'US'
                    }}
                    contactPoint={[
                        {
                            telephone: '+1-704-750-0963',
                            contactType: 'Customer Service',
                            email: 'hello@mayday-command.com'
                        }
                    ]}
                    sameAs={[
                        'https://api.veterandb.com/',
                        'https://app.veterandb.com/',
                        'https://veterandb.canny.io/',
                        'https://status.veterandb.com/',
                        'https://support.veterandb.com/',
                        'https://www.facebook.com/veterandb',
                        'https://www.instagram.com/veterandatabase/',
                        'https://www.linkedin.com/company/veterandb/',
                        'https://twitter.com/VeteranDatabase',
                        'https://www.youtube.com/@mayday-command'
                    ]}
                    url='https://veterandb.com/'
                />
                <Head>
                    <link rel='icon' href='img/favicon.ico' />
                    {/* Preload spinner logo for instant display */}
                    <link rel='preload' as='image' href='img/logo/icon-light.svg' />
                    <Script src='js/spinner.js' strategy='beforeInteractive' />
                </Head>
                <body style={{ background: '#ece2c6', minHeight: '100vh' }}>
                    {/* Place splash BEFORE Main/NextScript so it's there on first paint */}
                    <div
                        id='ssr-splash'
                        style={{
                            position: 'fixed',
                            inset: 0,
                            display: 'grid',
                            placeItems: 'center',
                            background: '#000',
                            zIndex: 2147483647,
                            opacity: 0.95
                        }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <img
                                src='/img/logo/icon-light.svg'
                                alt='Loading...'
                                width={250}
                                height={250}
                                style={{
                                    animation: 'vdb-pulse 1.6s ease-in-out infinite'
                                }}
                            />
                            <p
                                style={{
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: 24,
                                    marginTop: 12
                                }}
                            >
                                Loading...
                            </p>
                        </div>
                        <style
                            dangerouslySetInnerHTML={{
                                __html: `
                  @keyframes vdb-pulse {
                    0%, 100% { opacity: .6; transform: scale(.98); }
                    50%      { opacity: 1;  transform: scale(1); }
                  }
                `
                            }}
                        />
                    </div>
                    <Main />
                    <NextScript />
                </body>
            </Html>
        );
    }
}
