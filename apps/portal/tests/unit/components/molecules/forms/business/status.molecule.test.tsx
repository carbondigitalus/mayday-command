// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import BusinessStatusForm from '@/components/molecules/forms/business/status.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

jest.mock('@heroui/react', () => ({
    Input: ({ label, defaultValue, isDisabled }: any) => (
        <div>
            <label htmlFor='status-input'>{label}</label>
            <input id='status-input' defaultValue={defaultValue} disabled={isDisabled} readOnly />
        </div>
    )
}));

describe('BusinessStatusForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders "Active" when business isActive is true', () => {
        const business: BusinessDTO = { isActive: true } as BusinessDTO;
        render(<BusinessStatusForm business={business} />);

        expect(screen.getByLabelText('Active Business')).toHaveValue('Active');
    });

    it('renders "Inactive" when business isActive is false', () => {
        const business: BusinessDTO = { isActive: false } as BusinessDTO;
        render(<BusinessStatusForm business={business} />);

        expect(screen.getByLabelText('Active Business')).toHaveValue('Inactive');
    });

    it('disables the input', () => {
        const business: BusinessDTO = { isActive: true } as BusinessDTO;
        render(<BusinessStatusForm business={business} />);

        expect(screen.getByLabelText('Active Business')).toBeDisabled();
    });
});
