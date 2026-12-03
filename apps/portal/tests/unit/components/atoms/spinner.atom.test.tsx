import { render, screen } from '@testing-library/react';
import React from 'react';

import Spinner from '@/components/atoms/spinner.atom';

describe('Spinner', () => {
    it('renders nothing when showSpinner is false', () => {
        const { container } = render(<Spinner showSpinner={false} />);

        expect(container.firstChild).toBeNull();
    });

    it('renders the spinner when showSpinner is true', () => {
        render(<Spinner showSpinner={true} />);

        expect(screen.getByAltText('Loading...')).toBeTruthy();
        expect(screen.getByText('Loading...')).toBeTruthy();
    });

    it('applies the default bgColor, opacity, and size', () => {
        render(<Spinner showSpinner={true} />);

        const div = screen.getByAltText('Loading...').closest('div') as HTMLElement;
        const img = screen.getByAltText('Loading...') as HTMLImageElement;

        expect(div).toHaveClass('bg-black');
        expect(div).toHaveStyle({ opacity: 0.95 });
        expect(img).toHaveStyle({ height: 'auto', width: '250px' });
    });

    it('applies a custom bgColor when provided', () => {
        render(<Spinner showSpinner={true} bgColor='bg-white' />);

        const div = screen.getByAltText('Loading...').closest('div') as HTMLElement;

        expect(div).toHaveClass('bg-white');
    });

    it('applies a custom opacity when provided', () => {
        render(<Spinner showSpinner={true} opacity={0.5} />);

        const div = screen.getByAltText('Loading...').closest('div') as HTMLElement;

        expect(div).toHaveStyle({ opacity: 0.5 });
    });

    it('applies a custom size when provided', () => {
        render(<Spinner showSpinner={true} size={100} />);

        const img = screen.getByAltText('Loading...') as HTMLImageElement;

        expect(img).toHaveStyle({ height: 'auto', width: '100px' });
    });

    it('uses the white Mayday Command logo', () => {
        render(<Spinner showSpinner={true} />);

        expect(screen.getByAltText('Loading...')).toHaveAttribute('src', '/img/logo/logo-horizontal-white.png');
    });
});
