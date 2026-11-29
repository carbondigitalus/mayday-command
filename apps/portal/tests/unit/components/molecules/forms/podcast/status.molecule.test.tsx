// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import PodcastStatusForm from '@/components/molecules/forms/podcast/status.molecule';
import PodcastDTO from '@mayday-command/utils/dtos/Podcast.dto';

jest.mock('@heroui/react', () => ({
    Input: ({ label, defaultValue, isDisabled }: any) => (
        <div>
            <label htmlFor='status-input'>{label}</label>
            <input id='status-input' defaultValue={defaultValue} disabled={isDisabled} readOnly />
        </div>
    )
}));

describe('PodcastStatusForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders "Active" when podcast isActive is true', () => {
        const podcast: PodcastDTO = { isActive: true } as PodcastDTO;
        render(<PodcastStatusForm podcast={podcast} />);

        expect(screen.getByLabelText('Active Podcast')).toHaveValue('Active');
    });

    it('renders "Inactive" when podcast isActive is false', () => {
        const podcast: PodcastDTO = { isActive: false } as PodcastDTO;
        render(<PodcastStatusForm podcast={podcast} />);

        expect(screen.getByLabelText('Active Podcast')).toHaveValue('Inactive');
    });

    it('disables the input', () => {
        const podcast: PodcastDTO = { isActive: true } as PodcastDTO;
        render(<PodcastStatusForm podcast={podcast} />);

        expect(screen.getByLabelText('Active Podcast')).toBeDisabled();
    });
});
