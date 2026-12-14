import { render, screen } from '@testing-library/react';
import React from 'react';

import MenuIcon from '@/components/atoms/icons/menu.atom';

describe('MenuIcon', () => {
    it('renders an svg with the correct attributes', () => {
        render(<MenuIcon />);

        const svg = screen.getByRole('presentation', { hidden: true });

        expect(svg).toHaveAttribute('height', '1.5rem');
        expect(svg).toHaveAttribute('width', '1.5rem');
        expect(svg).toHaveAttribute('class', 'fill-greenDarkest');
        expect(svg).toHaveAttribute('aria-hidden', 'true');
        expect(svg).toHaveAttribute('viewBox', '0 0 448 512');
    });
});
