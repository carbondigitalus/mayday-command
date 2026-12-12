// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import NotFoundPage from '../../../src/pages/404';

jest.mock('../../../src/components/templates/public.template', () => {
    return function MockPublicTemplate(props: { children: React.ReactNode }) {
        return <div data-testid='public-template'>{props.children}</div>;
    };
});

describe('NotFoundPage', () => {
    it('renders the public template', () => {
        render(<NotFoundPage />);

        expect(screen.getByTestId('public-template')).toBeTruthy();
    });

    it('renders the Page Not Found heading', () => {
        render(<NotFoundPage />);

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Page Not Found');
    });

    it('sends the visitor back to the dashboard', () => {
        render(<NotFoundPage />);

        expect(screen.getByRole('button', { name: 'Back to the Dashboard' }).getAttribute('href')).toBe('/');
    });
});
