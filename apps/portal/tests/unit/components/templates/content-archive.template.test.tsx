import { render, screen } from '@testing-library/react';
import * as React from 'react';

import ContentArchiveTemplate from '@/components/templates/content-archive.template';

jest.mock('@/components/templates/portal.template', () => {
    return function MockPortalTemplate({ children, pageTitle }: any) {
        return (
            <div data-testid='portal-template' data-page-title={pageTitle}>
                {children}
            </div>
        );
    };
});

jest.mock('@heroui/react', () => ({
    Button: ({ children, ...props }: any) => <a {...props}>{children}</a>
}));

describe('ContentArchiveTemplate', () => {
    it('renders the PortalTemplate wrapper with the page title', () => {
        render(
            <ContentArchiveTemplate pageTitle='Business'>
                <div />
            </ContentArchiveTemplate>
        );

        expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Business');
    });

    it('adds no main landmark of its own, since PortalTemplate already provides one', () => {
        const { container } = render(
            <ContentArchiveTemplate pageTitle='Business'>
                <div />
            </ContentArchiveTemplate>
        );

        expect(container.querySelector('main')).toBeNull();
    });

    it('renders the listings heading using the page title', () => {
        render(
            <ContentArchiveTemplate pageTitle='Business'>
                <div />
            </ContentArchiveTemplate>
        );

        expect(screen.getByText('Business Listings')).toBeTruthy();
    });

    it('renders the create button with the correct href and label', () => {
        render(
            <ContentArchiveTemplate pageTitle='Business'>
                <div />
            </ContentArchiveTemplate>
        );

        const button = screen.getByRole('link', { name: 'Add Business' });
        expect(button).toHaveAttribute('href', '/business/create');
    });

    it('renders children content', () => {
        render(
            <ContentArchiveTemplate pageTitle='Business'>
                <div data-testid='child-content'>Child Content</div>
            </ContentArchiveTemplate>
        );

        expect(screen.getByTestId('child-content')).toBeTruthy();
    });
});
