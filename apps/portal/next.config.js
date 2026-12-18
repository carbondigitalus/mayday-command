// NPM Modules
import { fileURLToPath } from 'node:url';

// Shared Modules
import { copyBrandAssets } from '@mayday-command/branding-config/assets';

/** Copies the brand's logos and favicon from `packages/branding-config` into `public`, where the portal serves them.
 * This file loads on every `next dev`, `next build` and `next start`, so no run starts without them. */
copyBrandAssets(fileURLToPath(new URL('./public', import.meta.url)));

/** The API the portal calls. It's allowed in `connect-src` for requests and in `img-src` for organization logos,
 * which load through the API's `/asset/:assetID` links. */
const apiURL = process.env.NEXT_PUBLIC_API_URL ?? '';

/** Where the browser reaches file storage, the same address as the API's `STORAGE_ENDPOINT` unless that one is private
 * to the server. The API's `/asset/:assetID` links redirect there, so `img-src` has to allow it too. */
const storageURL = process.env.NEXT_PUBLIC_STORAGE_URL ?? '';

/** Production allows only the app's own script files. `next dev` also needs inline scripts and `eval`, for hot reloading
 * and React's error details. */
const scriptSources = process.env.NODE_ENV === 'development' ? "'self' 'unsafe-eval' 'unsafe-inline'" : "'self'";

const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    `img-src 'self' data: ${apiURL} ${storageURL}`,
    `connect-src 'self' ${apiURL}`,
    "style-src 'self' 'unsafe-inline'",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
    /** Stops `next dev` from writing an `AGENTS.md` into the app whenever it detects an AI agent. */
    agentRules: false,
    /** The e2e run sets `NEXT_DIST_DIR` so its dev server never shares a build directory with `start:dev`. */
    distDir: process.env.NEXT_DIST_DIR || '.next',
    /** Gives each page its own Turbopack runtime file, so no page carries an inline script and `script-src` can be
     * `'self'`. Next plans to remove this setting. */
    experimental: { turbopackSharedRuntime: false },
    reactStrictMode: true,
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    {
                        key: 'Content-Security-Policy',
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
