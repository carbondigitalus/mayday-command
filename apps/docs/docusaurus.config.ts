// NPM Modules
import type * as Preset from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import { themes } from 'prism-react-renderer';

/** The site's address. Change it here when the docs move to another domain. */
const siteURL = 'https://docs.maydaycommand.com';

/** The repository the "edit this page" links and the GitHub links point to. */
const repositoryURL = 'https://github.com/carbondigitalus/mayday-command';

/** The docs site. Pages are written in `docs/`, and a broken link fails the build. */
const config: Config = {
    baseUrl: '/',
    favicon: 'img/logo/favIcon.png',
    i18n: {
        defaultLocale: 'en',
        locales: ['en']
    },
    markdown: {
        hooks: { onBrokenMarkdownLinks: 'warn' },
        mermaid: true
    },
    onBrokenLinks: 'throw',
    organizationName: 'carbondigitalus',
    plugins: [['docusaurus-plugin-sass', {}]],
    presets: [
        [
            '@docusaurus/preset-classic',
            {
                debug: process.env.NODE_ENV === 'development',
                docs: {
                    editUrl: `${repositoryURL}/edit/main/apps/docs/`,
                    path: 'docs',
                    routeBasePath: 'docs',
                    sidebarPath: './sidebars.ts'
                },
                theme: {
                    customCss: './src/css/style.scss'
                }
            } satisfies Preset.Options
        ]
    ],
    projectName: 'mayday-command',
    tagline: 'Open-source help desk software, with documentation for everything it does today.',
    themeConfig: {
        footer: {
            copyright: `Copyright &copy; ${new Date().getFullYear()} &middot; Carbon Digital &middot; MIT License.`,
            links: [
                {
                    items: [{ label: 'Introduction', to: '/docs/intro' }],
                    title: 'Docs'
                },
                {
                    items: [
                        { href: 'https://maydaycommand.com', label: 'Website' },
                        { href: repositoryURL, label: 'GitHub' }
                    ],
                    title: 'More'
                }
            ],
            style: 'dark'
        },
        image: 'img/logo/open-graph-fb-logo.png',
        metadata: [
            { content: 'Mayday Command Docs', name: 'og:title' },
            { content: 'website', name: 'og:type' },
            { content: `${siteURL}/`, name: 'og:url' },
            { content: `${siteURL}/img/logo/open-graph-fb-logo.png`, name: 'og:image' },
            { content: 'Mayday Command Docs', name: 'og:site_name' },
            { content: 'summary_large_image', name: 'twitter:card' }
        ],
        navbar: {
            items: [
                { docId: 'intro', label: 'Docs', position: 'left', type: 'doc' },
                { href: repositoryURL, label: 'GitHub', position: 'right' }
            ],
            logo: {
                alt: 'Mayday Command logo',
                src: 'img/logo/icon-black.png'
            },
            title: 'Mayday Command'
        },
        prism: {
            darkTheme: themes.dracula,
            theme: themes.github
        }
    } satisfies Preset.ThemeConfig,
    themes: ['@docusaurus/theme-mermaid'],
    title: 'Mayday Command Docs',
    url: siteURL
};

export default config;
