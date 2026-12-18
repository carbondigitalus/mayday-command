// NPM Modules
import { DefaultSeoProps } from 'next-seo/pages';

// Shared Modules
import { brand, logos } from '@mayday-command/branding-config';

/** The portal's default SEO tags, applied to every page by `_app.tsx`. Pages override the title and description
 * where they need to. The name, description and Open Graph and X images come from `packages/branding-config`. */
const SEOConfig: DefaultSeoProps = {
    additionalMetaTags: [
        {
            content: `${process.env.NEXT_PUBLIC_PORTAL_URL}${logos.openGraphX.path}`,
            name: 'twitter:image'
        }
    ],
    description: brand.description,
    openGraph: {
        description: brand.description,
        images: [
            {
                alt: logos.openGraphFB.alt,
                height: logos.openGraphFB.height,
                type: 'image/png',
                url: `${process.env.NEXT_PUBLIC_PORTAL_URL}${logos.openGraphFB.path}`,
                width: logos.openGraphFB.width
            }
        ],
        locale: 'en_US',
        siteName: brand.name,
        type: 'website',
        url: process.env.NEXT_PUBLIC_PORTAL_URL
    },
    twitter: {
        cardType: 'summary_large_image'
    }
};

export default SEOConfig;
