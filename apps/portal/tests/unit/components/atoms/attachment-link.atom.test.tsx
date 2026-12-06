// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AttachmentLink from '@/components/atoms/attachment-link.atom';

describe('AttachmentLink', () => {
    it('opens the file in a new tab, without giving the page to the other site', () => {
        render(<AttachmentLink asset={{ fileName: 'photo.png', id: 'asset-1' }} />);

        const link = screen.getByRole('link', { name: 'photo.png' });

        expect(link.getAttribute('href')).toMatch(/\/asset\/asset-1$/);
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });
});
