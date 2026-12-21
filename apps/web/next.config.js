/** Production allows only the app's own script files. `next dev` also needs inline scripts and `eval`, for hot reloading
 * and React's error details. */
const scriptSources = process.env.NODE_ENV === 'development' ? "'self' 'unsafe-eval' 'unsafe-inline'" : "'self'";

/** Production allows only the app's own style files, and `style` attributes, which HeroUI's navbar uses to set one
 * custom property, but no `<style>` tags. `next dev` also needs inline `<style>` tags, for hot reloading. */
const styleSources =
    process.env.NODE_ENV === 'development'
        ? "'self' 'unsafe-inline'"
        : "'self' 'sha256-38RhXrc7EdReTKsOm23ZPOCUgniTUUcjky8QOOrQx6o='";

const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    "img-src 'self' data:",
    "connect-src 'self'",
    `style-src ${styleSources}`,
    "style-src-attr 'unsafe-inline'",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
    /** Stops `next dev` from writing an `AGENTS.md` into the app whenever it detects an AI agent. */
    agentRules: false,
    /** The accessibility tests set `NEXT_DIST_DIR` so their build never shares a directory with `start:dev` or `build`. */
    distDir: process.env.NEXT_DIST_DIR || '.next',
    /** Gives each page its own Turbopack runtime file, so no page carries an inline script and `script-src` can be
     * `'self'`. Next plans to remove this setting. */
    experimental: { turbopackSharedRuntime: false },
    /** Leaves out the `X-Powered-By: Next.js` header, which tells anyone who asks what the site runs on. */
    poweredByHeader: false,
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
                    /** The site loads nothing from another site, so it can refuse to be embedded in or mixed with one. */
                    {
                        key: 'Cross-Origin-Embedder-Policy',
                        value: 'require-corp'
                    },
                    {
                        key: 'Cross-Origin-Opener-Policy',
                        value: 'same-origin'
                    },
                    {
                        key: 'Cross-Origin-Resource-Policy',
                        value: 'same-origin'
                    },
                    /** Turns off the browser features the site never uses. */
                    {
                        key: 'Permissions-Policy',
                        value: 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()'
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
            },
            {
                source: '/faq',
                destination: '/faqs',
                permanent: true
            },
            {
                source: '/sitemaps.xml',
                destination: '/sitemap.xml',
                permanent: true
            }
        ];
    }
};

export default nextConfig;
