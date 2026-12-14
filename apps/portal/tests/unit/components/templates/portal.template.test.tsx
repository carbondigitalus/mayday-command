import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';
import { getCookie, removeCookie, setCookie } from 'typescript-cookie';

import PortalTemplate from '@/components/templates/portal.template';
import OrganizationContext from '@/utils/context/organization.context';

jest.mock('axios');
jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: jest.fn() }
}));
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
    Accordion: ({ children }: any) => <div>{children}</div>,
    AccordionItem: ({ children, title }: any) => (
        <div>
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
        <button onClick={onPress} role='menuitem' type='button' {...props}>
            {children}
        </button>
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
    membershipList: [{ organization: { id: 'org-1', name: 'Acme Org' }, role: 'organization:admin' }],
    role: null
};

const accountWithNoAccess: any = {
    verifications: emailVerified,
    id: '2',
    firstName: 'Civ',
    lastName: 'Ilian',
    email: 'civ@mayday-command.com',
    membershipList: [],
    role: null
};

const accountWithTwoOrgs: any = {
    verifications: emailVerified,
    id: '4',
    firstName: 'Two',
    lastName: 'Orgs',
    email: 'twoorgs@mayday-command.com',
    membershipList: [
        { organization: { id: 'org-1', name: 'Acme Org' }, role: 'organization:admin' },
        { organization: { id: 'org-2', name: 'Beta Org' }, role: 'organization:member' }
    ],
    role: null
};

const accountWithPlatformAdmin: any = {
    verifications: emailVerified,
    id: '5',
    firstName: 'Plat',
    lastName: 'Admin',
    email: 'platadmin@mayday-command.com',
    membershipList: [],
    role: 'platform:admin'
};

const accountUnverifiedEmail: any = {
    id: '8',
    firstName: 'Unverified',
    lastName: 'Email',
    email: 'unverified-email@mayday-command.com',
    verifications: undefined,
    membershipList: []
};

const accountWithOnlyRevokedAccess: any = {
    verifications: emailVerified,
    id: '3',
    firstName: 'Rev',
    lastName: 'Oked',
    email: 'rev@mayday-command.com',
    membershipList: [],
    role: null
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
            NEXT_PUBLIC_API_URL: 'https://api.example.test',
            NEXT_PUBLIC_DOMAIN_COOKIE: '.example.test'
        };
        jest.spyOn(window.sessionStorage.__proto__, 'clear').mockImplementation(() => undefined);
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
        process.env = originalEnv;
        (console.error as jest.Mock).mockRestore();
    });

    describe('when the API rejects the session', () => {
        it('redirects to the login page and renders the spinner', async () => {
            mockedAxios.mockRejectedValue({ response: { status: 401 } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByAltText('Loading...')).toBeTruthy();
            expect(Router.push).toHaveBeenCalledWith('/login');
            expect(mockedSetCookie).not.toHaveBeenCalled();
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
                    url: 'https://api.example.test/account/',
                    withCredentials: true
                })
            );
            // the session cookie is httpOnly: the page never reads it, nor sends it in the body
            expect(mockedAxios.mock.calls[0][0]).not.toHaveProperty('data');
            expect(mockedGetCookie.mock.calls.map(([name]) => name)).toEqual(
                mockedGetCookie.mock.calls.map(() => 'mayday-command-organizationID')
            );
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
                    url: 'https://api.example.test/account/logout'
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
                    url: 'https://api.example.test/account/logout'
                })
            );
        });

        it('shows the Mayday Command logo and only the account and logout profile actions to a non-admin', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: account } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByAltText('Mayday Command Logo')).toHaveAttribute(
                'src',
                '/img/logo/logo-horizontal-black.png'
            );
            expect(screen.getByRole('link', { name: 'My Account' })).toHaveAttribute('href', '/account');
            expect(screen.getByText('Logout')).toBeTruthy();
            expect(screen.queryByText('Docs')).toBeNull();
            expect(screen.queryByText('Roadmap')).toBeNull();
            expect(screen.queryByText('Support')).toBeNull();
            expect(screen.queryByRole('link', { name: 'Admin Settings' })).toBeNull();
        });

        it('offers Admin Settings in the profile actions to a platform admin', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountWithPlatformAdmin } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByRole('link', { name: 'Admin Settings' })).toHaveAttribute('href', '/admin');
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

        describe('the menu on a phone', () => {
            const renderPage = async () => {
                mockedGetCookie.mockReturnValue('token123');
                mockedAxios.mockResolvedValue({ data: { data: account } });

                await act(async () => {
                    render(
                        <PortalTemplate pageTitle='Dashboard'>
                            <div />
                        </PortalTemplate>
                    );
                });

                return {
                    button: screen.getByRole('button', { name: 'Menu' }),
                    menu: document.getElementById('portal-menu')
                };
            };

            it('starts closed, and the button names the menu it controls', async () => {
                const { button, menu } = await renderPage();

                expect(button.getAttribute('aria-controls')).toBe('portal-menu');
                expect(button.getAttribute('aria-expanded')).toBe('false');
                expect(menu?.className).toContain('hidden');
            });

            it('opens and closes with the button', async () => {
                const { button, menu } = await renderPage();

                fireEvent.click(button);

                expect(button.getAttribute('aria-expanded')).toBe('true');
                expect(menu?.className).toContain('block');
                expect(menu?.className).not.toMatch(/(^| )hidden( |$)/);

                fireEvent.click(button);

                expect(button.getAttribute('aria-expanded')).toBe('false');
                expect(menu?.className).toMatch(/(^| )hidden( |$)/);
            });

            it('closes with Escape, and gives focus back to the button', async () => {
                const { button } = await renderPage();

                fireEvent.click(button);
                fireEvent.keyDown(document, { key: 'Escape' });

                expect(button.getAttribute('aria-expanded')).toBe('false');
                expect(document.activeElement).toBe(button);
            });

            it('leaves focus alone when Escape is pressed with the menu closed', async () => {
                const { button } = await renderPage();

                fireEvent.keyDown(document, { key: 'Escape' });

                expect(button.getAttribute('aria-expanded')).toBe('false');
                expect(document.activeElement).not.toBe(button);
            });

            it('ignores other keys while the menu is open', async () => {
                const { button } = await renderPage();

                fireEvent.click(button);
                fireEvent.keyDown(document, { key: 'a' });

                expect(button.getAttribute('aria-expanded')).toBe('true');
            });

            it('stops listening for Escape once the page is gone', async () => {
                const removeListener = jest.spyOn(document, 'removeEventListener');

                mockedGetCookie.mockReturnValue('token123');
                mockedAxios.mockResolvedValue({ data: { data: account } });

                let view: ReturnType<typeof render> | undefined;

                await act(async () => {
                    view = render(
                        <PortalTemplate pageTitle='Dashboard'>
                            <div />
                        </PortalTemplate>
                    );
                });

                view?.unmount();

                expect(removeListener).toHaveBeenCalledWith('keydown', expect.any(Function));

                removeListener.mockRestore();
            });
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
            expect(selector).toHaveClass('bg-greenDarkest', 'text-sandLight', 'rounded-lg', 'lg:mr-4');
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
            mockedGetCookie.mockReturnValue(undefined);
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
                'mayday-command-organizationID',
                'org-2',
                expect.objectContaining({ domain: '.example.test' })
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

    describe('email step', () => {
        afterEach(() => {
            window.history.pushState({}, '', '/');
        });

        it('shows on non-dashboard routes too — the block is global, not page-scoped', async () => {
            window.history.pushState({}, '', '/account');
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountUnverifiedEmail } });

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Account'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'email');
        });

        it('stays open when the locked step is "dismissed"', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockResolvedValue({ data: { data: accountUnverifiedEmail } });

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

            expect(screen.getByTestId('onboarding-modal')).toHaveAttribute('data-active-step', 'email');
        });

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
                expect.objectContaining({ url: 'https://api.example.test/account/' })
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
                expect.objectContaining({ method: 'post', url: 'https://api.example.test/account/logout' })
            );
        });
    });

    describe('when the account retrieval API call fails', () => {
        it('redirects to the login page', async () => {
            mockedGetCookie.mockReturnValue('token123');
            mockedAxios.mockRejectedValue(new Error('Not found'));

            await act(async () => {
                render(
                    <PortalTemplate pageTitle='Dashboard'>
                        <div />
                    </PortalTemplate>
                );
            });

            expect(Router.push).toHaveBeenCalledWith('/login');
        });
    });
});
