// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import PortalPage from '@/pages/index';
import AccountContext from '@/utils/context/account.context';

jest.mock('next-seo/pages', () => ({
    generateNextSeo: jest.fn(() => null)
}));

jest.mock('components/templates', () => ({
    PortalTemplate: function MockPortalTemplate(props: { children: React.ReactNode; pageTitle: string }) {
        return (
            <div data-testid='portal-template' data-page-title={props.pageTitle}>
                {props.children}
            </div>
        );
    }
}));

describe('PortalPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders the portal template with the Dashboard title', () => {
        render(
            <AccountContext.Provider value={{ email: 'jared@carbondigital.us' } as any}>
                <PortalPage account={undefined as any} />
            </AccountContext.Provider>
        );

        expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Dashboard');
    });

    it('adds no main landmark of its own, since PortalTemplate already provides one', () => {
        const { container } = render(
            <AccountContext.Provider value={{ email: 'jared@carbondigital.us' } as any}>
                <PortalPage account={undefined as any} />
            </AccountContext.Provider>
        );

        expect(container.querySelector('main')).toBeNull();
    });

    it('renders the account email from context', () => {
        render(
            <AccountContext.Provider value={{ email: 'jared@carbondigital.us' } as any}>
                <PortalPage account={undefined as any} />
            </AccountContext.Provider>
        );

        expect(screen.getByText('Account Email: jared@carbondigital.us')).toBeTruthy();
    });
});
