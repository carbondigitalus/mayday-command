import { render, screen } from '@testing-library/react';
import * as React from 'react';

import NonProfitStatusForm from '@/components/molecules/forms/nonprofit/status.molecule';

jest.mock('@heroui/react', () => ({
    Input: ({ label, defaultValue, isDisabled }: any) => (
        <div>
            <label htmlFor='status'>{label}</label>
            <input id='status' defaultValue={defaultValue} disabled={isDisabled} readOnly />
        </div>
    )
}));

describe('NonProfitStatusForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders "Active" when the nonprofit is active', () => {
        render(<NonProfitStatusForm nonprofit={{ isActive: true } as any} />);

        const input = screen.getByLabelText('Active NonProfit') as HTMLInputElement;
        expect(input.value).toBe('Active');
    });

    it('renders "Inactive" when the nonprofit is not active', () => {
        render(<NonProfitStatusForm nonprofit={{ isActive: false } as any} />);

        const input = screen.getByLabelText('Active NonProfit') as HTMLInputElement;
        expect(input.value).toBe('Inactive');
    });

    it('renders "Inactive" when isActive is undefined', () => {
        render(<NonProfitStatusForm nonprofit={{} as any} />);

        const input = screen.getByLabelText('Active NonProfit') as HTMLInputElement;
        expect(input.value).toBe('Inactive');
    });

    it('disables the input field', () => {
        render(<NonProfitStatusForm nonprofit={{ isActive: true } as any} />);

        const input = screen.getByLabelText('Active NonProfit') as HTMLInputElement;
        expect(input).toBeDisabled();
    });
});
