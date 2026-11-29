// NPM Modules
import { DefaultSeoProps } from 'next-seo/pages';

/** The portal's default SEO tags, applied to every page by `_app.tsx`. Pages override the title and description
 * where they need to. The Open Graph and X images live in `public/img/logo`. */
const SEOConfig: DefaultSeoProps = {
    additionalMetaTags: [
        {
            content: `${process.env.NEXT_PUBLIC_PORTAL_URL}/img/logo/open-graph-x-logo.png`,
            name: 'twitter:image'
        }
    ],
    description: 'Sign in to Mayday Command, the open-source help desk for teams that run their own stack.',
    openGraph: {
        description: 'Sign in to Mayday Command, the open-source help desk for teams that run their own stack.',
        images: [
            {
                alt: 'Mayday Command Logo',
                height: 856,
                type: 'image/png',
                url: `${process.env.NEXT_PUBLIC_PORTAL_URL}/img/logo/open-graph-fb-logo.png`,
                width: 1640
            }
        ],
        locale: 'en_US',
        siteName: 'Mayday Command',
        type: 'website',
        url: process.env.NEXT_PUBLIC_PORTAL_URL
    },
    twitter: {
        cardType: 'summary_large_image'
    }
};

export default SEOConfig;
