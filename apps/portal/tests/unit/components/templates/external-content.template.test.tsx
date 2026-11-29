import { render, screen } from '@testing-library/react';
import * as React from 'react';

import ExternalContentTemplate from '@/components/templates/external-content.template';

jest.mock('@/components/templates/portal.template', () => {
    return function MockPortalTemplate({ children, pageTitle }: any) {
        return (
            <div data-testid='portal-template' data-page-title={pageTitle}>
                {children}
            </div>
        );
    };
});

describe('ExternalContentTemplate', () => {
    it('renders the PortalTemplate wrapper with the page title', () => {
        render(
            <ExternalContentTemplate pageTitle='Podcast'>
                <div />
            </ExternalContentTemplate>
        );

        expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Podcast');
    });

    it('adds no main landmark of its own, since PortalTemplate already provides one', () => {
        const { container } = render(
            <ExternalContentTemplate pageTitle='Podcast'>
                <div />
            </ExternalContentTemplate>
        );

        expect(container.querySelector('main')).toBeNull();
    });

    it('renders the page title heading', () => {
        render(
            <ExternalContentTemplate pageTitle='Podcast'>
                <div />
            </ExternalContentTemplate>
        );

        expect(screen.getByText('Podcast')).toBeTruthy();
    });

    it('renders children content', () => {
        render(
            <ExternalContentTemplate pageTitle='Podcast'>
                <div data-testid='child-content'>Child Content</div>
            </ExternalContentTemplate>
        );

        expect(screen.getByTestId('child-content')).toBeTruthy();
    });
});
