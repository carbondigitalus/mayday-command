import { render, screen } from '@testing-library/react';
import React from 'react';

import EyeFilledIcon from '@/components/atoms/icons/eye-filled.atom';

describe('EyeFilledIcon', () => {
    it('renders the svg with the correct attributes', () => {
        render(<EyeFilledIcon classList='text-2xl' />);

        const svg = screen.getByRole('presentation', { hidden: true });

        expect(svg).toBeTruthy();
        expect(svg).toHaveAttribute('aria-hidden', 'true');
        expect(svg).toHaveAttribute('fill', 'none');
        expect(svg).toHaveAttribute('height', '1em');
        expect(svg).toHaveAttribute('width', '1em');
        expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    });

    it('applies the classList prop to the svg', () => {
        render(<EyeFilledIcon classList='text-2xl text-default-400' />);

        const svg = screen.getByRole('presentation', { hidden: true });

        expect(svg).toHaveClass('text-2xl');
        expect(svg).toHaveClass('text-default-400');
    });
});
