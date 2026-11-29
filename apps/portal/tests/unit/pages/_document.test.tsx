// NPM Modules
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Custom Modules
import Document from '@/pages/_document';

jest.mock('next/document', () => ({
    __esModule: true,
    Html: ({ children, lang, ...props }: any) => (
        <html data-testid='html' lang={lang} {...props}>
            {children}
        </html>
    ),
    Head: ({ children }: any) => <>{children}</>,
    Main: (props: any) => <div data-testid='main' {...props} />,
    NextScript: (props: any) => <div data-testid='next-script' {...props} />
}));

jest.mock('next/script', () => ({
    __esModule: true,
    default: ({ src, strategy, ...props }: any) => <script data-src={src} data-strategy={strategy} {...props} />
}));

jest.mock('next-seo', () => ({
    __esModule: true,
    BreadcrumbJsonLd: (props: any) => <div data-testid='breadcrumb-json-ld' data-items={JSON.stringify(props.items)} />,
    ImageJsonLd: (props: any) => <div data-testid='image-json-ld' data-images={JSON.stringify(props.images)} />,
    OrganizationJsonLd: (props: any) => <div data-testid='organization-json-ld' data-name={props.name} />
}));

describe('Document page', () => {
    const renderDocument = (): string => renderToStaticMarkup(<Document />);

    it('renders the html shell with english language', () => {
        const html = renderDocument();

        expect(html).toContain('lang="en"');
        expect(html).toContain('data-testid="main"');
        expect(html).toContain('data-testid="next-script"');
    });

    it('renders the breadcrumb, image, and organization JSON-LD blocks', () => {
        const html = renderDocument();

        expect(html).toContain('data-testid="breadcrumb-json-ld"');
        expect(html).toContain('data-testid="image-json-ld"');
        expect(html).toContain('data-testid="organization-json-ld"');
        expect(html).toContain('data-name="Mayday Command"');
    });

    it('renders the favicon link', () => {
        const html = renderDocument();

        expect(html).toContain('rel="icon"');
        expect(html).toContain('href="/img/favicon.ico"');
    });

    it('renders the preload image link', () => {
        const html = renderDocument();

        expect(html).toContain('rel="preload"');
        expect(html).toContain('as="image"');
        expect(html).toContain('href="/img/logo/logo-horizontal-white.png"');
    });

    it('renders the spinner script with beforeInteractive strategy', () => {
        const html = renderDocument();

        expect(html).toContain('data-src="js/spinner.js"');
        expect(html).toContain('data-strategy="beforeInteractive"');
    });

    it('renders the splash screen markup', () => {
        const html = renderDocument();

        expect(html).toContain('id="ssr-splash"');
        expect(html).toContain('Loading...');
    });

    it('renders the splash logo with the correct asset path', () => {
        const html = renderDocument();

        expect(html).toContain('src="/img/logo/logo-horizontal-white.png"');
        expect(html).toContain('alt="Loading..."');
        expect(html).toContain('width="250"');
        expect(html).toContain('height:auto');
    });

    it('renders the inline animation styles for the splash screen', () => {
        const html = renderDocument();

        expect(html).toContain('@keyframes splash-pulse');
        expect(html).toContain('transform: scale(1)');
    });

    it('renders the body with the expected base styling', () => {
        const html = renderDocument();

        expect(html).toContain('<body');
        expect(html).toContain('background:#fff');
        expect(html).toContain('min-height:100vh');
    });
});
