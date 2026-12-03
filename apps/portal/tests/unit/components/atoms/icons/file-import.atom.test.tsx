import { render, screen } from '@testing-library/react';
import React from 'react';

import FileImportIcon from '@/components/atoms/icons/file-import.atom';

describe('FileImportIcon', () => {
    it('renders an svg with default size and empty className', () => {
        render(<FileImportIcon />);

        const svg = screen.getByRole('presentation', { hidden: true });

        expect(svg).toHaveAttribute('height', '250');
        expect(svg).toHaveAttribute('width', '250');
        expect(svg).toHaveAttribute('class', '');
    });

    it('applies custom size and className props', () => {
        render(<FileImportIcon className='text-red-500' size={32} />);

        const svg = screen.getByRole('presentation', { hidden: true });

        expect(svg).toHaveAttribute('height', '32');
        expect(svg).toHaveAttribute('width', '32');
        expect(svg).toHaveAttribute('class', 'text-red-500');
    });
});
