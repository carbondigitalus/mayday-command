import { render, screen } from '@testing-library/react';
import * as React from 'react';

import DirectoryStatusForm from '@/components/molecules/forms/directory/status.molecule';

jest.mock('@heroui/react', () => ({
    Input: ({ label, defaultValue, isDisabled, type }: any) => (
        <div>
            <label htmlFor='directory-status-input'>{label}</label>
            <input id='directory-status-input' defaultValue={defaultValue} disabled={isDisabled} readOnly type={type} />
        </div>
    )
}));

describe('DirectoryStatusForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('shows "Active" when the directory is active', () => {
        render(<DirectoryStatusForm directory={{ isActive: true } as any} />);

        expect(screen.getByLabelText('Active Directory')).toHaveValue('Active');
    });

    it('shows "Inactive" when the directory is not active', () => {
        render(<DirectoryStatusForm directory={{ isActive: false } as any} />);

        expect(screen.getByLabelText('Active Directory')).toHaveValue('Inactive');
    });

    it('renders the input as disabled', () => {
        render(<DirectoryStatusForm directory={{ isActive: true } as any} />);

        expect(screen.getByLabelText('Active Directory')).toBeDisabled();
    });
});
