// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import LoginPage from '@/pages/login';

jest.mock('next-seo/pages', () => ({
    generateNextSeo: jest.fn(() => null)
}));

describe('LoginPage', () => {
    it('renders the login placeholder', () => {
        render(<LoginPage />);

        expect(screen.getByRole('heading', { level: 1, name: 'Log In' })).toBeTruthy();
        expect(screen.getByAltText('Mayday Command Logo')).toHaveAttribute(
            'src',
            '/img/logo/logo-horizontal-black.png'
        );
        expect(screen.getByText('Login is coming soon.')).toBeTruthy();
    });

    it('renders on its own, without the portal template that redirects here', () => {
        const { container } = render(<LoginPage />);

        expect(container.querySelectorAll('main')).toHaveLength(1);
        expect(screen.queryByAltText('Loading...')).toBeNull();
    });
});
