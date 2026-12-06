// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import MainMenu from '@/components/organisms/main.menu';

jest.mock('@heroui/react', () => ({
    Link: ({ children, href }: { children?: React.ReactNode; href?: string }) => <a href={href}>{children}</a>
}));

describe('MainMenu', () => {
    it('links to the dashboard, organizations and tickets, and nowhere else', () => {
        render(<MainMenu />);

        expect(screen.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
            ['Dashboard', '/'],
            ['Organizations', '/organization'],
            ['Tickets', '/ticket']
        ]);
    });
});
