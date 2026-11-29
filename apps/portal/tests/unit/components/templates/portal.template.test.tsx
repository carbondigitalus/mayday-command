import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';
import { getCookie, removeCookie, setCookie } from 'typescript-cookie';

import PortalTemplate from '@/components/templates/portal.template';
import OrganizationContext from '@/utils/context/organization.context';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock(
    'typescript-cookie',
    () => ({
        getCookie: jest.fn(),
        removeCookie: jest.fn(),
        setCookie: jest.fn()
    }),
    { virtual: true }
);
const mockedGetCookie = getCookie as jest.Mock;
const mockedRemoveCookie = removeCookie as jest.Mock;
const mockedSetCookie = setCookie as jest.Mock;

jest.mock('@heroui/react', () => ({
    Accordion: ({ children, onSelectionChange, selectedKeys }: any) => (
        <div data-selected={JSON.stringify(selectedKeys)} data-testid='accordion'>
            <button onClick={() => onSelectionChange(new Set(['listings']))}>open-listings</button>
            <button onClick={() => onSelectionChange(new Set())}>close-listings</button>
            {children}
        </div>
    ),
    AccordionItem: ({ children, startContent, title }: any) => (
        <div>
            {startContent}
            <div>{title}</div>
            {children}
        </div>
    ),
    Avatar: ({ icon, ...props }: any) => (
        <div {...props}>
            avatar
            {icon}
        </div>
    ),
    AvatarIcon: () => <div>avatar-icon</div>,
    Badge: ({ children }: any) => <div>{children}</div>,
    Chip: ({ children }: any) => <span data-testid='chip'>{children}</span>,
    Dropdown: ({ children }: any) => <div>{children}</div>,
    DropdownItem: ({ children, onPress, ...props }: any) => (
        <div role='menuitem' onClick={onPress} {...props}>
            {children}
        </div>
    ),
    DropdownMenu: ({ children }: any) => <div>{children}</div>,
    DropdownTrigger: ({ children }: any) => <div>{children}</div>,
    Link: ({ children, href, ...props }: any) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
    Listbox: ({ children }: any) => <ul>{children}</ul>,
    ListboxItem: ({ children, href, startContent }: any) => (
        <li>
            {startContent}
            <a href={href}>{children}</a>
        </li>
    ),
    Navbar: ({ children }: any) => <nav>{children}</nav>,
    NavbarBrand: ({ children }: any) => <div>{children}</div>,
    // Like HeroUI, a NavbarContent is a <ul> unless told otherwise with `as`.
    NavbarContent: ({ as: Tag = 'ul', children }: any) => <Tag>{children}</Tag>
}));

jest.mock('components/organisms', () => ({
    OnboardingModal: ({
        activeStep,
        applicableSteps,
        isOpen,
        onClose,
        onLogout,
        onStepComplete,
        organizationInitialView
    }: any) =>
        isOpen ? (
            <div
                data-testid='onboarding-modal'
                data-active-step={activeStep?.id}
                data-applicable-steps={applicableSteps.map((step: any) => step.id).join(',')}
                data-initial-view={organizationInitialView}
            >
                <button onClick={onClose}>Close Modal</button>
                <button onClick={onLogout}>Trigger Logout</button>
                <button onClick={onStepComplete}>Trigger Step Complete</button>
            </div>
        ) : null
}));

const emailVerified = { email: { status: 'verified', provider: 'otp', verifiedOn: null } };

const account: any = {
    verifications: emailVerified,
    id: '1',
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@mayday-command.com',
    accessList: [
        {
            status: 'active',
            role: { name: 'admin', module: { key: 'organization' } },
            organization: { id: 'org-1', name: 'Acme Org' }
        }
    ]
};

const accountWithNoAccess: any = {
    verifications: emailVerified,
    id: '2',
    firstName: 'Civ',
    lastName: 'Ilian',
    email: 'civ@mayday-command.com',
    accessList: []
};

const accountWithTwoOrgs: any = {
    verifications: emailVerified,
    id: '4',
    firstName: 'Two',
    lastName: 'Orgs',
    email: 'twoorgs@mayday-command.com',
    accessList: [
        {
            status: 'active',
            role: { name: 'admin', module: { key: 'organization' } },
            organization: { id: 'org-1', name: 'Acme Org' }
        },
        {
            status: 'active',
            role: { name: 'editor', module: { key: 'organization' } },
            organization: { id: 'org-2', name: 'Beta Org' }
        }
    ]
};

const accountWithPlatformAdmin: any = {
    verifications: emailVerified,
    id: '5',
    firstName: 'Plat',
    lastName: 'Admin',
    email: 'platadmin@mayday-command.com',
    accessList: [
        {
            status: 'active',
            role: { name: 'admin', module: { key: 'platform' } }
        }
    ]
};

const accountUnverifiedVeteran: any = {
    id: '6',
    firstName: 'Unverified',
    lastName: 'Vet',
    email: 'unverified@mayday-command.com',
    accountType: 'veteran',
    verifications: emailVerified,
    accessList: []
};

const accountVerifiedVeteran: any = {
    id: '7',
    firstName: 'Verified',
    lastName: 'Vet',
    email: 'verified@mayday-command.com',
    accountType: 'veteran',
    verifications: { ...emailVerified, veteran: { status: 'verified', provider: 'manual', verifiedOn: null } },
    accessList: []
};

const accountUnverifiedEmail: any = {
    id: '8',
    firstName: 'Unverified',
    lastName: 'Email',
    email: 'unverified-email@mayday-command.com',
    accountType: 'civilian',
    verifications: undefined,
    accessList: []
};

const accountWithOnlyRevokedAccess: any = {
    verifications: emailVerified,
    id: '3',
    firstName: 'Rev',
    lastName: 'Oked',
    email: 'rev@mayday-command.com',
    accessList: [
        {
            status: 'revoked',
            role: { name: 'admin', module: { key: 'organization' } }
        }
    ]
};

// NOTE: this jsdom/jest-environment version marks `window.location` and
// `location.assign` as non-configurable own properties, so they cannot be
// replaced or spied on (delete+reassign, Object.defineProperty, and
// jest.spyOn all throw). Calling the real `assign()` only logs a harmless
// "Not implemented: navigation" jsdom error rather than throwing, so the
// component code path still executes (and is covered) - we just assert on
// the other observable side effects (cookies, axios calls) instead of the
// exact redirect URL, and silence the expected console noise.
describe('PortalTemplate', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        jest.clearAllMocks();
        process.env = {
            ...originalEnv,
            NEXT_PUBLIC_API_URL: 'https://api.veterandb.com',
            NEXT_PUBLIC_SSO_URL: 'https://sso.veterandb.com',
            NEXT_PUBLIC_STORAGE_URL_WIDGET: 'https://storage.veterandb.com',
            NEXT_PUBLIC_DOMAIN_COOKIE: '.veterandb.com'
        } as NodeJS.ProcessEnv;
        jest.spyOn(window.sessionStorage.__proto__, 'clear').mockImplementation(() => undefined);
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
        process.env = originalEnv;
        (console.error as jest.Mock).mockRestore();
    });

    describe('when the API rejects the session', () => {
        it('redirects to the SSO app and renders the spinner', async () => {
            mockedAxios.mockRejectedValue({ response: { status: 401 } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByAltText('Loading...')).toBeTruthy();
            expect(mockedSetCookie).toHaveBeenCalledWith(
                'veterandb-sso-redirect',
                window.location.href,
                expect.objectContaining({ domain: '.veterandb.com' })
            );
        });
    });

    describe('when the session is valid', () => {
        it('retrieves the account and renders the authenticated layout', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div data-testid='page-content' />
                    </PortalTemplate>
                );
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: 'https://api.veterandb.com/account/',
                    withCredentials: true
                })
            );
            // the session cookie is httpOnly: the page never reads it, nor sends it in the body
            expect(mockedAxios.mock.calls[0][0]).not.toHaveProperty('data');
            expect(mockedGetCookie).not.toHaveBeenCalledWith('veterandb-access');
            expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
            expect(screen.getByText('Jane Doe')).toBeTruthy();
            expect(screen.getByTestId('page-content')).toBeTruthy();
        });

        it('logs the user out when the logout menu item is pressed', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValueOnce({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            mockedAxios.mockResolvedValueOnce({ statusText: 'OK' });

            await act(async () => {
                fireEvent.click(screen.getByText('Logout'));
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: 'https://api.veterandb.com/account/logout'
                })
            );
            // the server clears the httpOnly cookie, which page script cannot remove
            expect(mockedRemoveCookie).not.toHaveBeenCalled();
        });

        it('handles a logout API failure without throwing', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValueOnce({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            mockedAxios.mockRejectedValueOnce(new Error('Logout failed'));

            await act(async () => {
                fireEvent.click(screen.getByText('Logout'));
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: 'https://api.veterandb.com/account/logout'
                })
            );
        });

        it('renders all of the sidebar navigation links', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
            expect(screen.getByRole('link', { name: 'Organizations' })).toHaveAttribute('href', '/organization');
            expect(screen.getByRole('link', { name: 'Business' })).toHaveAttribute('href', '/business');
            expect(screen.getByRole('link', { name: 'Directory' })).toHaveAttribute('href', '/directory');
            expect(screen.getByRole('link', { name: 'NonProfit' })).toHaveAttribute('href', '/nonprofit');
            expect(screen.getByRole('link', { name: 'Podcast' })).toHaveAttribute('href', '/podcast');
            expect(screen.getByText('Listings')).toBeTruthy();
            expect(screen.getByText('More')).toBeTruthy();
            expect(screen.getByText('Exchange')).toBeTruthy();
            expect(screen.getByText('Profile')).toBeTruthy();
            expect(screen.getByText('VeteranDB Podcast')).toBeTruthy();
            // One pill on the More group, none repeated on Exchange, Profile, VeteranDB Magazine and VeteranDB Podcast.
            expect(screen.getAllByTestId('chip').map((chip) => chip.textContent)).toEqual(['Coming Soon']);
        });

        it('hides the Admin group and Content link from an account that is only an organization member', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.queryByText('Admin')).toBeNull();
            expect(screen.queryByText('Content')).toBeNull();
        });

        it('hides the Admin-Approvals link for a non-platform:admin account', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.queryByText('Approvals')).toBeNull();
        });

        it('shows the Admin-Approvals link for a platform:admin account', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({
                data: { data: accountWithPlatformAdmin }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByText('Admin')).toBeTruthy();
            expect(screen.getByRole('link', { name: 'Accounts' })).toHaveAttribute('href', '/admin');
            expect(screen.getByRole('link', { name: 'Approvals' })).toHaveAttribute('href', '/access/pending');
        });

        it.each([
            ['platform', 'admin'],
            ['cms', 'contributor'],
            ['magazine', 'editor']
        ])('links Content to the CMS admin in a new tab for a %s:%s account', async (moduleKey, roleName) => {
            process.env.NEXT_PUBLIC_CONTENT_URL = 'https://content.example.com';
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({
                data: {
                    data: {
                        ...accountWithNoAccess,
                        accessList: [{ status: 'active', role: { name: roleName, module: { key: moduleKey } } }]
                    }
                }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            const link = screen.getByRole('link', { name: 'Content' });

            expect(link).toHaveAttribute('href', 'https://content.example.com/admin');
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        });

        it('hides Content when the CMS grant has been revoked', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({
                data: {
                    data: {
                        ...accountWithNoAccess,
                        accessList: [{ status: 'revoked', role: { name: 'editor', module: { key: 'cms' } } }]
                    }
                }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.queryByText('Content')).toBeNull();
        });

        it('keeps the page title out of a list, which may only hold list items', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            const title = screen.getByRole('heading', { level: 1, name: 'Dashboard' });

            expect(title.parentElement?.tagName).not.toBe('UL');
            expect(title.parentElement?.tagName).not.toBe('OL');
        });

        it('opens the sidebar group holding the current page', async () => {
            window.history.pushState({}, '', '/directory');
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Directory'>
                        <div />
                    </PortalTemplate>
                );
            });

            const opened = screen
                .getAllByTestId('accordion')
                .map((accordion) => accordion.getAttribute('data-selected'));

            expect(opened).toEqual(['["listings"]', '[]']);
            window.history.pushState({}, '', '/');
        });

        it('opens and closes a sidebar group when it is toggled', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getAllByTestId('accordion')[0]).toHaveAttribute('data-selected', '[]');

            fireEvent.click(screen.getAllByText('open-listings')[0]);

            expect(screen.getAllByTestId('accordion')[0]).toHaveAttribute('data-selected', '["listings"]');

            fireEvent.click(screen.getAllByText('close-listings')[0]);

            expect(screen.getAllByTestId('accordion')[0]).toHaveAttribute('data-selected', '[]');
        });

        it('still renders the sidebar when the account has no qualifying access role', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({
                data: { data: accountWithNoAccess }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
            expect(screen.getByText('Civ Ilian')).toBeTruthy();
        });

        it('hides the listing links (Business/Directory/NonProfit/Podcast) for an orgless account', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({
                data: { data: accountWithNoAccess }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
            expect(screen.getByRole('link', { name: 'Organizations' })).toHaveAttribute('href', '/organization');
            expect(screen.queryByRole('link', { name: 'Business' })).toBeNull();
            expect(screen.queryByRole('link', { name: 'Directory' })).toBeNull();
            expect(screen.queryByRole('link', { name: 'NonProfit' })).toBeNull();
            expect(screen.queryByRole('link', { name: 'Podcast' })).toBeNull();
            expect(screen.queryByText('Listings')).toBeNull();
            expect(screen.queryByText('More')).toBeNull();
            expect(screen.queryByText('Exchange')).toBeNull();
            expect(screen.queryByText('Profile')).toBeNull();
            expect(screen.queryByText('VeteranDB Podcast')).toBeNull();
        });

        it('shows the listing links for an account with organization access', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByRole('link', { name: 'Business' })).toHaveAttribute('href', '/business');
            expect(screen.getByRole('link', { name: 'Directory' })).toHaveAttribute('href', '/directory');
            expect(screen.getByRole('link', { name: 'NonProfit' })).toHaveAttribute('href', '/nonprofit');
            expect(screen.getByRole('link', { name: 'Podcast' })).toHaveAttribute('href', '/podcast');
            expect(screen.getByText('Listings')).toBeTruthy();
            expect(screen.getByText('More')).toBeTruthy();
            expect(screen.getByText('Exchange')).toBeTruthy();
            expect(screen.getByText('Profile')).toBeTruthy();
            expect(screen.getByText('VeteranDB Podcast')).toBeTruthy();
        });

        it('still renders the sidebar when the account only holds a revoked grant', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({
                data: { data: accountWithOnlyRevokedAccess }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
        });

        it('shows the default-selected organization when the account has organization access', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getAllByText('Acme Org').length).toBeGreaterThan(0);
        });

        it('renders the organization selector as a distinct button showing the active organization', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            const selector = screen.getByRole('button', { name: 'Acme Org' });
            expect(selector).toHaveClass('bg-greenDarkest', 'text-sandLight', 'rounded-lg', 'mr-4');
        });

        it('hides the organization selector when the account has no organization access', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({
                data: { data: accountWithNoAccess }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.queryByText('Select Organization')).toBeNull();
        });

        it('switches the active organization when a different organization is selected', async () => {
            mockedGetCookie.mockImplementation((name: string) =>
                name === 'veterandb-access' ? 'token123' : undefined
            );
            mockedAxios.mockResolvedValue({
                data: { data: accountWithTwoOrgs }
            });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getAllByText('Acme Org').length).toBeGreaterThan(0);

            await act(async () => {
                fireEvent.click(screen.getByText('Beta Org'));
            });

            expect(mockedSetCookie).toHaveBeenCalledWith(
                'veterandb-organizationID',
                'org-2',
                expect.objectContaining({ domain: '.veterandb.com' })
            );
        });
    });

    describe('organization step', () => {
        afterEach(() => {
            window.history.pushState({}, '', '/');
        });

        it('opens automatically on the dashboard for an orgless, non-staff account', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountWithNoAccess } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div data-testid='page-content' />
                    </PortalTemplate>
                );
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'organization');
            expect(screen.getByTestId('page-content')).toBeTruthy();
        });

        it('does not open for an account that already has organization access', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.queryByTestId('onboarding-modal')).toBeNull();
        });

        it('does not open for a staff account even with no organization access', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountWithPlatformAdmin } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.queryByTestId('onboarding-modal')).toBeNull();
        });

        it('does not open when not on the dashboard route', async () => {
            window.history.pushState({}, '', '/account');
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountWithNoAccess } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Account'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.queryByTestId('onboarding-modal')).toBeNull();
        });

        it('closes when dismissed', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountWithNoAccess } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByTestId('onboarding-modal')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('Close Modal'));
            });

            expect(screen.queryByTestId('onboarding-modal')).toBeNull();
        });

        it('exposes openCreateOrganizationModal through OrganizationContext, opening straight to the create view', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <OrganizationContext.Consumer>
                            {({ openCreateOrganizationModal }) => (
                                <button onClick={openCreateOrganizationModal}>Add Organization</button>
                            )}
                        </OrganizationContext.Consumer>
                    </PortalTemplate>
                );
            });

            expect(screen.queryByTestId('onboarding-modal')).toBeNull();

            await act(async () => {
                fireEvent.click(screen.getByText('Add Organization'));
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'organization');
            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-initial-view', 'create');
        });

        it('closes an explicitly requested modal when dismissed, leaving an account with organizations alone', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <OrganizationContext.Consumer>
                            {({ openCreateOrganizationModal }) => (
                                <button onClick={openCreateOrganizationModal}>Add Organization</button>
                            )}
                        </OrganizationContext.Consumer>
                    </PortalTemplate>
                );
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Add Organization'));
            });
            await act(async () => {
                fireEvent.click(screen.getByText('Close Modal'));
            });

            expect(screen.queryByTestId('onboarding-modal')).toBeNull();
        });

        it('reopens a dismissed modal when Add Organization is pressed again', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountWithNoAccess } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <OrganizationContext.Consumer>
                            {({ openCreateOrganizationModal }) => (
                                <button onClick={openCreateOrganizationModal}>Add Organization</button>
                            )}
                        </OrganizationContext.Consumer>
                    </PortalTemplate>
                );
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Close Modal'));
            });
            expect(screen.queryByTestId('onboarding-modal')).toBeNull();

            await act(async () => {
                fireEvent.click(screen.getByText('Add Organization'));
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-initial-view', 'create');
        });
    });

    describe('veteran step', () => {
        afterEach(() => {
            window.history.pushState({}, '', '/');
        });

        it('shows on the dashboard for an unverified Veteran account, ahead of the organization step', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountUnverifiedVeteran } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div data-testid='page-content' />
                    </PortalTemplate>
                );
            });

            const modal = screen.getByTestId('onboarding-modal');
            expect(modal).toHaveAttribute('data-active-step', 'veteran');
            expect(modal).toHaveAttribute('data-applicable-steps', 'email,veteran,organization');
            expect(screen.queryByTestId('page-content')).toBeNull();
        });

        it('does not show for a Verified Veteran account', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountVerifiedVeteran } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'organization');
        });

        it('does not apply to a Civilian account', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountWithNoAccess } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute(
                'data-applicable-steps',
                'email,organization'
            );
        });

        it('shows on non-dashboard routes too — the block is global, not page-scoped', async () => {
            window.history.pushState({}, '', '/account');
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountUnverifiedVeteran } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Account'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'veteran');
        });

        it('stays open when the locked step is "dismissed"', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountUnverifiedVeteran } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });
            await act(async () => {
                fireEvent.click(screen.getByText('Close Modal'));
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'veteran');
        });
    });

    describe('email step', () => {
        it('comes first for an account whose email is not verified, and withholds the page behind it', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountUnverifiedEmail } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div data-testid='page-content' />
                    </PortalTemplate>
                );
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'email');
            expect(screen.queryByTestId('page-content')).toBeNull();
        });

        it('moves on without a reload once the account is re-read as verified', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValueOnce({ data: { data: accountUnverifiedEmail } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div data-testid='page-content' />
                    </PortalTemplate>
                );
            });

            mockedAxios.mockResolvedValueOnce({ data: { data: accountWithNoAccess } });

            await act(async () => {
                fireEvent.click(screen.getByText('Trigger Step Complete'));
            });

            expect(mockedAxios).toHaveBeenLastCalledWith(
                expect.objectContaining({ url: 'https://api.veterandb.com/account/' })
            );
            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'organization');
            expect(screen.getByTestId('page-content')).toBeTruthy();
        });

        it('closes the modal and renders the page once every step is satisfied', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValueOnce({ data: { data: accountUnverifiedEmail } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div data-testid='page-content' />
                    </PortalTemplate>
                );
            });

            mockedAxios.mockResolvedValueOnce({ data: { data: account } });

            await act(async () => {
                fireEvent.click(screen.getByText('Trigger Step Complete'));
            });

            expect(screen.queryByTestId('onboarding-modal')).toBeNull();
            expect(screen.getByTestId('page-content')).toBeTruthy();
        });

        it('lets the user log out from the modal', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValueOnce({ data: { data: accountUnverifiedEmail } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            mockedAxios.mockResolvedValueOnce({ statusText: 'OK' });

            await act(async () => {
                fireEvent.click(screen.getByText('Trigger Logout'));
            });

            expect(mockedAxios).toHaveBeenLastCalledWith(
                expect.objectContaining({ method: 'post', url: 'https://api.veterandb.com/account/logout' })
            );
        });
    });

    describe('when the account retrieval API call fails', () => {
        it('redirects to the SSO app', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockRejectedValue(new Error('Not found'));

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(mockedSetCookie).toHaveBeenCalledWith(
                'veterandb-sso-redirect',
                window.location.href,
                expect.objectContaining({ domain: '.veterandb.com' })
            );
        });
    });
});
