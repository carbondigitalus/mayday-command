// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import SkipLink, { mainContentID } from '@/components/atoms/skip-link.atom';

describe('SkipLink', () => {
    it('links to the main content', () => {
        render(<SkipLink />);

        const link = screen.getByRole('link', { name: 'Skip to main content' });

        expect(link.getAttribute('href')).toBe(`#${mainContentID}`);
    });

    it('is hidden until it has focus', () => {
        render(<SkipLink />);

        const { className } = screen.getByRole('link', { name: 'Skip to main content' });

        expect(className).toContain('sr-only');
        expect(className).toContain('focus:not-sr-only');
    });
});
