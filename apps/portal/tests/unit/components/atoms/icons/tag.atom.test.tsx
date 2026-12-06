// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TagIcon from '@/components/atoms/icons/tag.atom';

describe('TagIcon', () => {
    it('renders an svg with the correct attributes', () => {
        render(<TagIcon />);

        const svg = screen.getByRole('presentation', { hidden: true });

        expect(svg).toHaveAttribute('height', '2rem');
        expect(svg).toHaveAttribute('width', '2rem');
        expect(svg).toHaveAttribute('class', 'fill-greenDarkest');
        expect(svg).toHaveAttribute('aria-hidden', 'true');
        expect(svg).toHaveAttribute('viewBox', '0 0 640 640');
    });
});
