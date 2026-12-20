// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminMenu from '@/components/organisms/admin.menu';

jest.mock('@heroui/react', () => ({
    Accordion: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    AccordionItem: ({ children, title }: { children?: React.ReactNode; title?: React.ReactNode }) => (
        <div>
            <div>{title}</div>
            {children}
        </div>
    ),
    Chip: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
    Link: ({ children, href }: { children?: React.ReactNode; href?: string }) => <a href={href}>{children}</a>
}));

describe('AdminMenu', () => {
    it('links back to the main portal, ahead of the admin sections', () => {
        render(<AdminMenu />);

        const links = screen.getAllByRole('link');

        expect(links[0].textContent).toBe('Back to App');
        expect(links[0].getAttribute('href')).toBe('/');
    });

    it('lists Accounts and Teams under People', () => {
        render(<AdminMenu />);

        expect(screen.getByText('People')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Accounts' }).getAttribute('href')).toBe('/admin/accounts');
        expect(screen.getByRole('link', { name: 'Teams' }).getAttribute('href')).toBe('/admin/teams');
    });

    it('lists Ticket Tags under Tickets', () => {
        render(<AdminMenu />);

        expect(screen.getByText('Tickets')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Ticket Tags' }).getAttribute('href')).toBe('/admin/ticket-tags');
    });
});
