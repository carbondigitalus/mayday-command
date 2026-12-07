import { fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

import PortalMenu, { PortalMenuSection, getActiveSectionKeys } from '@/components/organisms/portal.menu';

jest.mock('@heroui/react', () => ({
    Accordion: ({ children, onSelectionChange, selectedKeys }: any) => (
        <div data-selected={JSON.stringify(selectedKeys)} data-testid='accordion'>
            <button onClick={() => onSelectionChange(new Set([children.key]))}>open {children.key}</button>
            <button onClick={() => onSelectionChange(new Set())}>close {children.key}</button>
            <button onClick={() => onSelectionChange('all')}>all {children.key}</button>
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
    Chip: ({ children }: any) => <span data-testid='chip'>{children}</span>,
    Link: ({ children, href, ...props }: any) => (
        <a href={href} {...props}>
            {children}
        </a>
    )
}));

const sections: PortalMenuSection[] = [
    { href: '/', icon: <i>home</i>, isVisible: true, key: 'dashboard', label: 'Dashboard' },
    {
        icon: <i>table</i>,
        isVisible: true,
        items: [
            { href: '/business', key: 'business', label: 'Business' },
            { href: '/directory', key: 'directory', label: 'Directory' }
        ],
        key: 'listings',
        label: 'Listings'
    },
    {
        external: true,
        href: 'https://content.example.com/admin',
        icon: <i>news</i>,
        isVisible: true,
        key: 'content',
        label: 'Content'
    },
    {
        comingSoon: true,
        icon: <i>shop</i>,
        isVisible: true,
        items: [
            { key: 'exchange', label: 'Exchange' },
            { key: 'profile', label: 'Profile' }
        ],
        key: 'more',
        label: 'More'
    },
    {
        icon: <i>skull</i>,
        isVisible: false,
        items: [{ href: '/admin', key: 'admin', label: 'Accounts' }],
        key: 'admin',
        label: 'Admin'
    }
];

/** The open keys of each group, in page order. */
function openGroups() {
    return screen.getAllByTestId('accordion').map((accordion) => accordion.getAttribute('data-selected'));
}

describe('PortalMenu', () => {
    it('renders a link row with its icon for a section with an address', () => {
        render(<PortalMenu sections={sections} />);

        expect(screen.getByRole('link', { name: /Dashboard/ })).toHaveAttribute('href', '/');
        expect(screen.getByText('home')).toBeTruthy();
        expect(screen.getByRole('link', { name: /Dashboard/ })).not.toHaveAttribute('target');
    });

    it('shows the pill on no section by default', () => {
        render(<PortalMenu sections={sections.filter((section) => !section.comingSoon)} />);

        expect(screen.queryByTestId('chip')).toBeNull();
    });

    it('opens an external section in a new tab without leaking the opener', () => {
        render(<PortalMenu sections={sections} />);

        const link = screen.getByRole('link', { name: /Content/ });

        expect(link).toHaveAttribute('href', 'https://content.example.com/admin');
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('renders a section with items as a group holding its links', () => {
        render(<PortalMenu sections={sections} />);

        expect(screen.getByText('Listings')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Business' })).toHaveAttribute('href', '/business');
        expect(screen.getByRole('link', { name: 'Directory' })).toHaveAttribute('href', '/directory');
    });

    it('renders an item with no address as a plain label, not a link', () => {
        render(<PortalMenu sections={sections} />);

        expect(screen.getByText('Exchange')).toBeTruthy();
        expect(screen.getByText('Profile')).toBeTruthy();
        expect(screen.queryByRole('link', { name: 'Exchange' })).toBeNull();
    });

    it('puts one Coming Soon pill on a section marked coming soon, and none on its items or other sections', () => {
        render(<PortalMenu sections={sections} />);

        const pills = screen.getAllByTestId('chip');

        expect(pills).toHaveLength(1);
        expect(pills[0].textContent).toBe('Coming Soon');
        expect(screen.getByText('More').parentElement).toContainElement(pills[0]);
        expect(screen.getByText('Exchange').parentElement).not.toContainElement(pills[0]);
    });

    it('gives link rows and group links a brand-green hover shadow', () => {
        render(<PortalMenu sections={sections} />);

        [screen.getByRole('link', { name: /Dashboard/ }), screen.getByRole('link', { name: 'Business' })].forEach(
            (link) => {
                expect(link).toHaveClass('hover:shadow-lg', 'hover:shadow-greenDarkest/50', 'transition-shadow');
            }
        );
    });

    it('leaves out hidden sections', () => {
        render(<PortalMenu sections={sections} />);

        expect(screen.queryByText('Admin')).toBeNull();
        expect(screen.queryByRole('link', { name: 'Accounts' })).toBeNull();
    });

    it('opens the group holding the current page', () => {
        window.history.pushState({}, '', '/directory');
        render(<PortalMenu sections={sections} />);

        expect(openGroups()).toEqual(['["listings"]', '[]']);
        window.history.pushState({}, '', '/');
    });

    it('opens and closes a group when it is toggled', () => {
        render(<PortalMenu sections={sections} />);

        fireEvent.click(screen.getByText('open listings'));
        expect(openGroups()).toEqual(['["listings"]', '[]']);

        fireEvent.click(screen.getByText('close listings'));
        expect(openGroups()).toEqual(['[]', '[]']);
    });

    it.each([
        ['/', 'homeDashboard'],
        ['/business', 'Business'],
        ['/directory/abc/create', 'Directory']
    ])('highlights only the link for %s', (pathname, label) => {
        window.history.pushState({}, '', pathname);
        render(<PortalMenu sections={sections} />);

        const current = screen.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');

        expect(current).toHaveLength(1);
        expect(current[0]).toHaveClass('bg-safetyYellow', 'text-black');
        expect(current[0].textContent).toBe(label);
        window.history.pushState({}, '', '/');
    });

    it('treats a select-all as the group opening', () => {
        render(<PortalMenu sections={sections} />);

        fireEvent.click(screen.getByText('all more'));

        expect(openGroups()).toEqual(['[]', '["more"]']);
    });
});

describe('items with an except list', () => {
    const ticketSections: PortalMenuSection[] = [
        {
            icon: <i>ticket</i>,
            isVisible: true,
            items: [
                { except: ['/ticket/department'], href: '/ticket', key: 'all', label: 'All Tickets' },
                { href: '/ticket/department', key: 'department', label: 'Department Tickets' }
            ],
            key: 'ticket',
            label: 'Tickets'
        }
    ];

    afterEach(() => {
        window.history.pushState({}, '', '/');
    });

    it.each([
        ['/ticket', 'All Tickets'],
        ['/ticket/abc-123', 'All Tickets'],
        ['/ticket/department', 'Department Tickets'],
        ['/ticket/department/extra', 'Department Tickets']
    ])('highlights only the item for %s', (pathname, label) => {
        window.history.pushState({}, '', pathname);
        render(<PortalMenu sections={ticketSections} />);

        expect(
            screen
                .getAllByRole('link')
                .filter((link) => link.getAttribute('aria-current') === 'page')
                .map((link) => link.textContent)
        ).toEqual([label]);
    });

    it('still opens the group on an address that only the other item matches', () => {
        expect(getActiveSectionKeys(ticketSections, '/ticket/department')).toEqual(['ticket']);
    });
});

describe('getActiveSectionKeys', () => {
    it.each([
        ['/business', ['listings']],
        ['/directory', ['listings']],
        ['/directory/abc/create', ['listings']],
        ['/admin', ['admin']],
        ['/businesses', []],
        ['/', []],
        ['/organization', []]
    ])('for %s opens %j', (pathname, expected) => {
        expect(getActiveSectionKeys(sections, pathname)).toEqual(expected);
    });

    it('finds a group even while it is hidden, so it is open once it appears', () => {
        expect(sections[4].isVisible).toBe(false);
        expect(getActiveSectionKeys(sections, '/admin/123')).toEqual(['admin']);
    });

    it('ignores items without an address', () => {
        expect(getActiveSectionKeys(sections, '/exchange')).toEqual([]);
    });
});
