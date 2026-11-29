// NPM Modules
import { fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import OrganizationArchivePage from '@/pages/organization/index';
import AccountContext from '@/utils/context/account.context';
import OrganizationContext from '@/utils/context/organization.context';

jest.mock('@heroui/react', () => ({
    Button: ({ children, onPress, ...props }: any) => (
        <button onClick={onPress} {...props}>
            {children}
        </button>
    ),
    Card: ({ children, ...props }: any) => (
        <div data-testid='card' {...props}>
            {children}
        </div>
    ),
    CardBody: ({ children, ...props }: any) => (
        <div data-testid='card-body' {...props}>
            {children}
        </div>
    ),
    Link: ({ children, href }: any) => <a href={href}>{children}</a>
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

const accessList = [
    {
        status: 'active',
        organization: { id: 'org-1', name: 'Acme Org', logo: 'organization-logo-org-1.png' }
    },
    {
        status: 'active',
        organization: { id: 'org-2', name: 'Beta Org' }
    },
    {
        status: 'revoked',
        organization: { id: 'org-3', name: 'Revoked Org' }
    }
];

describe('OrganizationArchivePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders the portal template with the Organizations title', () => {
        const openCreateOrganizationModal = jest.fn();
        render(
            <AccountContext.Provider value={{ accessList: [] } as any}>
                <OrganizationContext.Provider
                    value={{
                        organization: null,
                        organizationList: [],
                        openCreateOrganizationModal
                    }}
                >
                    <OrganizationArchivePage />
                </OrganizationContext.Provider>
            </AccountContext.Provider>
        );

        expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Organizations');

        fireEvent.click(screen.getByText('Add Organization'));
        expect(openCreateOrganizationModal).toHaveBeenCalledTimes(1);
    });

    it('renders a card for each accessible organization', () => {
        render(
            <AccountContext.Provider value={{ accessList } as any}>
                <OrganizationContext.Provider
                    value={{
                        organization: null,
                        organizationList: [],
                        openCreateOrganizationModal: jest.fn()
                    }}
                >
                    <OrganizationArchivePage />
                </OrganizationContext.Provider>
            </AccountContext.Provider>
        );

        expect(screen.getByText('Acme Org')).toBeTruthy();
        expect(screen.getByText('Beta Org')).toBeTruthy();
        expect(screen.queryByText('Revoked Org')).toBeNull();

        const links = screen
            .getAllByRole('link')
            .filter((link) => link.getAttribute('href')?.startsWith('/organization/'));
        expect(links.some((link) => link.getAttribute('href') === '/organization/org-1')).toBe(true);
        expect(links.some((link) => link.getAttribute('href') === '/organization/org-2')).toBe(true);
    });

    it('shows each organization logo on its card, falling back to the default logo', () => {
        const originalUploadsURL = process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS;
        process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = 'https://storage.example.test/images';

        render(
            <AccountContext.Provider value={{ accessList } as any}>
                <OrganizationContext.Provider
                    value={{
                        organization: null,
                        organizationList: [],
                        openCreateOrganizationModal: jest.fn()
                    }}
                >
                    <OrganizationArchivePage />
                </OrganizationContext.Provider>
            </AccountContext.Provider>
        );

        expect(screen.getByAltText('Acme Org Logo')).toHaveAttribute(
            'src',
            'https://storage.example.test/images/organization-logo-org-1.png'
        );
        expect(screen.getByAltText('Beta Org Logo')).toHaveAttribute(
            'src',
            'https://storage.example.test/images/default-logo.png'
        );
        expect(screen.queryByAltText('Revoked Org Logo')).toBeNull();
        // Natural aspect ratio: width-driven, no fixed height forcing a squeeze.
        expect(screen.getByAltText('Acme Org Logo')).toHaveClass('w-full', 'h-auto');
        expect(screen.getByAltText('Acme Org Logo').className).not.toMatch(/\bh-\d/);

        process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = originalUploadsURL;
    });

    it('renders nothing extra when the account has no organization access', () => {
        render(
            <AccountContext.Provider value={{} as any}>
                <OrganizationContext.Provider
                    value={{
                        organization: null,
                        organizationList: [],
                        openCreateOrganizationModal: jest.fn()
                    }}
                >
                    <OrganizationArchivePage />
                </OrganizationContext.Provider>
            </AccountContext.Provider>
        );

        expect(screen.getByTestId('portal-template')).toBeTruthy();
    });
});
