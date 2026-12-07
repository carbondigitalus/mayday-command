// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import MainMenu from '@/components/organisms/main.menu';
import AccountContext from '@/utils/context/account.context';

/** Plain stand-ins for the accordion, so a group's links are always in the page. */
jest.mock('@heroui/react', () => ({
    Accordion: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    AccordionItem: ({ children, title }: { children?: React.ReactNode; title?: React.ReactNode }) => (
        <div>
            <div>{title}</div>
            {children}
        </div>
    ),
    Chip: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
    Link: ({
        'aria-current': ariaCurrent,
        children,
        href
    }: {
        'aria-current'?: 'page';
        'children'?: React.ReactNode;
        'href'?: string;
    }) => (
        <a aria-current={ariaCurrent} href={href}>
            {children}
        </a>
    )
}));

const customer = {
    email: 'jane@example.com',
    id: 'account-1',
    isActive: true,
    password: '',
    role: AccountRole.OrganizationMember
};

/** The menu's links, as text and address. */
function links() {
    return screen.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]);
}

describe('MainMenu', () => {
    afterEach(() => {
        window.history.pushState({}, '', '/');
    });

    it('gives a customer the dashboard, organizations and one tickets link', () => {
        render(
            <AccountContext.Provider value={customer}>
                <MainMenu />
            </AccountContext.Provider>
        );

        expect(links()).toEqual([
            ['Dashboard', '/'],
            ['Organizations', '/organization'],
            ['Tickets', '/ticket']
        ]);
    });

    it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
        'gives a %s a Tickets group with all, department and my tickets',
        (role) => {
            render(
                <AccountContext.Provider value={{ ...customer, role }}>
                    <MainMenu />
                </AccountContext.Provider>
            );

            expect(links()).toEqual([
                ['Dashboard', '/'],
                ['Organizations', '/organization'],
                ['All Tickets', '/ticket'],
                ['Department Tickets', '/ticket/department'],
                ['My Tickets', '/ticket/mine']
            ]);
            expect(screen.getByText('Tickets')).toBeTruthy();
        }
    );

    it.each(['/ticket/department', '/ticket/mine'])('does not highlight All Tickets on %s', (pathname) => {
        window.history.pushState({}, '', pathname);
        render(
            <AccountContext.Provider value={{ ...customer, role: AccountRole.PlatformAgent }}>
                <MainMenu />
            </AccountContext.Provider>
        );

        expect(screen.getByRole('link', { name: 'All Tickets' }).getAttribute('aria-current')).toBeNull();
    });

    it.each([
        ['/ticket/department', 'Department Tickets'],
        ['/ticket/mine', 'My Tickets']
    ])('highlights only %s on its page', (pathname, label) => {
        window.history.pushState({}, '', pathname);
        render(
            <AccountContext.Provider value={{ ...customer, role: AccountRole.PlatformAgent }}>
                <MainMenu />
            </AccountContext.Provider>
        );

        expect(
            screen
                .getAllByRole('link')
                .filter((link) => link.getAttribute('aria-current') === 'page')
                .map((link) => link.textContent)
        ).toEqual([label]);
    });

    it('highlights All Tickets on a ticket page of its own', () => {
        window.history.pushState({}, '', '/ticket/abc-123');
        render(
            <AccountContext.Provider value={{ ...customer, role: AccountRole.PlatformAgent }}>
                <MainMenu />
            </AccountContext.Provider>
        );

        expect(screen.getByRole('link', { name: 'All Tickets' }).getAttribute('aria-current')).toBe('page');
    });

    it('gives the customer links before the account is known', () => {
        render(<MainMenu />);

        expect(links()).toContainEqual(['Tickets', '/ticket']);
    });
});
