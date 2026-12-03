import { render, screen } from '@testing-library/react';
import React from 'react';

import MicrophoneLinesIcon from '@/components/atoms/icons/microphone-lines.atom';

describe('MicrophoneLinesIcon', () => {
    it('renders an svg with the correct attributes', () => {
        render(<MicrophoneLinesIcon />);

        const svg = screen.getByRole('presentation', { hidden: true });

        expect(svg).toHaveAttribute('height', '2rem');
        expect(svg).toHaveAttribute('width', '2rem');
        expect(svg).toHaveAttribute('class', 'fill-greenDarkest');
        expect(svg).toHaveAttribute('aria-hidden', 'true');
        expect(svg).toHaveAttribute('viewBox', '0 0 640 640');
    });
});
