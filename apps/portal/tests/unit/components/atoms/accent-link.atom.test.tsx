// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AccentLink from '@/components/atoms/accent-link.atom';

describe('AccentLink', () => {
    it('opens in a new tab, without giving the page to the other site', () => {
        render(<AccentLink href='https://example.com'>a link</AccentLink>);

        const link = screen.getByRole('link', { name: 'a link' });

        expect(link.getAttribute('href')).toBe('https://example.com');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it('underlines the text in the accent color', () => {
        render(<AccentLink href='https://example.com'>a link</AccentLink>);

        const { className } = screen.getByRole('link', { name: 'a link' });

        expect(className).toContain('decoration-safetyYellow');
        expect(className).toContain('decoration-2');
    });
});
