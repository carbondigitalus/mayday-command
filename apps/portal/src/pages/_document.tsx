// NPM Modules
import { Html, Head, Main, NextScript } from 'next/document';
import Script from 'next/script';
import { BreadcrumbJsonLd, ImageJsonLd, OrganizationJsonLd } from 'next-seo';
import React from 'react';

// Shared Modules
import { brand, colors, logos, webFavicon } from '@mayday-command/branding-config';

/** The portal's HTML shell: Mayday Command structured data, the favicon, and a splash screen that shows on first
 * paint until the app hydrates. */
export default class Document extends React.Component {
    render() {
        return (
            <Html lang='en'>
                <BreadcrumbJsonLd
                    items={[
                        {
                            name: 'Home',
                            item: process.env.NEXT_PUBLIC_PORTAL_URL
                        }
                    ]}
                />
                <ImageJsonLd
                    images={[
                        {
                            acquireLicensePage:
                                'https://github.com/carbondigitalus/mayday-command/blob/main/license.md',
                            contentUrl: `${process.env.NEXT_PUBLIC_PORTAL_URL}${logos.knowledgeGraph.path}`,
                            creator: {
                                '@type': 'Organization',
                                'name': brand.name
                            },
                            creditText: brand.name,
                            copyrightNotice: `© ${brand.legalName}`,
                            license: 'https://github.com/carbondigitalus/mayday-command/blob/main/license.md'
                        }
                    ]}
                />
                <OrganizationJsonLd
                    type='Organization'
                    logo={`${process.env.NEXT_PUBLIC_PORTAL_URL}${logos.seoSchema.path}`}
                    legalName={brand.legalName}
                    name={brand.name}
                    address={{
                        addressLocality: 'Charlotte',
                        addressRegion: 'NC',
                        addressCountry: 'US'
                    }}
                    contactPoint={[
                        {
                            contactType: 'Customer Service',
                            email: brand.contactEmail
                        }
                    ]}
                    sameAs={['https://github.com/carbondigitalus/mayday-command']}
                    url={process.env.NEXT_PUBLIC_PORTAL_URL}
                />
                <Head>
                    <link rel='icon' href={webFavicon.path} />
                    {/** Preload the splash logo so it shows on first paint. */}
                    <link rel='preload' as='image' href={logos.horizontalWhite.path} />
                    <Script src='js/spinner.js' strategy='beforeInteractive' />
                </Head>
                <body style={{ background: colors.white, minHeight: '100vh' }}>
                    {/** The splash sits before Main/NextScript so it's there on first paint. */}
                    <div
                        id='ssr-splash'
                        style={{
                            position: 'fixed',
                            inset: 0,
                            display: 'grid',
                            placeItems: 'center',
                            background: colors.black,
                            zIndex: 2147483647,
                            opacity: 0.95
                        }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <img
                                src={logos.horizontalWhite.path}
                                alt='Loading...'
                                width={250}
                                style={{
                                    animation: 'splash-pulse 1.6s ease-in-out infinite',
                                    height: 'auto'
                                }}
                            />
                            <p
                                style={{
                                    color: colors.white,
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
                  @keyframes splash-pulse {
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
