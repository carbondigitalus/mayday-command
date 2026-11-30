/** The API the portal calls. It's allowed in `connect-src` for requests and in `img-src` for organization logos,
 * which load through the API's `/asset/:assetID` links. */
const apiURL = process.env.NEXT_PUBLIC_API_URL ?? '';

const contentSecurityPolicy = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    `img-src 'self' data: ${apiURL}`,
    `connect-src 'self' ${apiURL}`,
    "style-src 'self' 'unsafe-inline'",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests'
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
    /** Stops `next dev` from writing an `AGENTS.md` into the app whenever it detects an AI agent. */
    agentRules: false,
    /** The e2e run sets `NEXT_DIST_DIR` so its dev server never shares a build directory with `start:dev`. */
    distDir: process.env.NEXT_DIST_DIR || '.next',
    reactStrictMode: true,
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    {
                        key: 'Content-Security-Policy-Report-Only',
                        value: contentSecurityPolicy
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'strict-origin-when-cross-origin'
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff'
                    },
                    {
                        key: 'X-Frame-Options',
                        value: 'SAMEORIGIN'
                    }
                ]
            }
        ];
    },
    async redirects() {
        return [
            {
                source: '/:path/',
                permanent: false,
                destination: '/:path'
            }
        ];
    }
};

export default nextConfig;
