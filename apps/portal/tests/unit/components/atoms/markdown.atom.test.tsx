// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import Markdown from '@/components/atoms/markdown.atom';

/** `react-markdown` ships only as an ES module, which Jest can't load. This stands in for it: it shows the text, and
 * asks the `a` component the atom gives it to draw a link, as the real one does for each link it finds. */
jest.mock('react-markdown', () => ({
    __esModule: true,
    default: ({
        children,
        components
    }: {
        children: string;
        components: { a: (props: { children: React.ReactNode; href?: string }) => React.ReactNode };
    }) => (
        <div>
            <p>{children}</p>
            {components.a({ children: 'a link', href: 'https://example.com' })}
        </div>
    )
}));

describe('Markdown', () => {
    it('hands the Markdown to the renderer', () => {
        render(<Markdown>Hello **world**</Markdown>);

        expect(screen.getByText('Hello **world**')).toBeTruthy();
    });

    it('opens links in a new tab, without giving the page to the other site', () => {
        render(<Markdown>[a link](https://example.com)</Markdown>);

        const link = screen.getByRole('link', { name: 'a link' });

        expect(link.getAttribute('href')).toBe('https://example.com');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
        expect(link.className).toContain('decoration-safetyYellow');
    });
});
