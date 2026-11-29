// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountVerificationForm from '@/components/molecules/forms/account/verification.molecule';
import VerificationProvider from '@mayday-command/utils/enums/VerificationProvider.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';
import VerificationType from '@mayday-command/utils/enums/VerificationType.enum';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isLoading, type }: any) => (
        <button type={type ?? 'button'} disabled={isLoading}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='verification-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} defaultValue={defaultValue} />
        </div>
    ),
    Select: ({ label, name, children, defaultSelectedKeys }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <select id={name} name={name} defaultValue={defaultSelectedKeys?.[0] ?? ''}>
                <option value='' />
                {React.Children.map(children, (child: any) => (
                    <option key={child.key} value={child.key}>
                        {child.props.children}
                    </option>
                ))}
            </select>
        </div>
    ),
    SelectItem: ({ children }: any) => <>{children}</>
}));

const mockOnUpdated = jest.fn();

describe('AccountVerificationForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NEXT_PUBLIC_API_URL = 'https://api.veterandb.com';
    });

    it('renders the Veteran label with no pre-filled values when there is no existing record', () => {
        render(<AccountVerificationForm accountID='acc-1' type={VerificationType.Veteran} onUpdated={mockOnUpdated} />);

        expect(screen.getByText('Veteran Verification')).toBeTruthy();
        expect(screen.getByLabelText('Status')).toHaveValue('');
        expect(screen.getByLabelText('Provider')).toHaveValue(VerificationProvider.Manual);
    });

    it('renders the Dependent label and pre-fills from an existing record', () => {
        render(
            <AccountVerificationForm
                accountID='acc-1'
                type={VerificationType.Dependent}
                record={{
                    status: VerificationStatus.Verified,
                    provider: VerificationProvider.Manual,
                    verifiedOn: new Date('2026-01-15')
                }}
                onUpdated={mockOnUpdated}
            />
        );

        expect(screen.getByText('Dependent Verification')).toBeTruthy();
        expect(screen.getByLabelText('Status')).toHaveValue(VerificationStatus.Verified);
        expect(screen.getByLabelText('Verified On')).toHaveValue('2026-01-15');
    });

    it('submits the patch to the admin verification endpoint and calls onUpdated on success', async () => {
        const updatedAccount = { id: 'acc-1' };
        mockedAxios.mockResolvedValue({ data: { data: updatedAccount } });

        render(<AccountVerificationForm accountID='acc-1' type={VerificationType.Veteran} onUpdated={mockOnUpdated} />);

        fireEvent.change(screen.getByLabelText('Status'), { target: { value: VerificationStatus.Verified } });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'verification-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                method: 'patch',
                url: 'https://api.veterandb.com/account/admin/acc-1/verification',
                data: expect.objectContaining({
                    type: VerificationType.Veteran,
                    status: VerificationStatus.Verified,
                    provider: VerificationProvider.Manual
                })
            })
        );
        expect(mockOnUpdated).toHaveBeenCalledWith(updatedAccount);
    });

    it('shows an error alert when the request fails', async () => {
        mockedAxios.mockRejectedValue({ response: { data: { message: 'Not allowed.' } } });

        render(<AccountVerificationForm accountID='acc-1' type={VerificationType.Veteran} onUpdated={mockOnUpdated} />);

        fireEvent.change(screen.getByLabelText('Status'), { target: { value: VerificationStatus.Verified } });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'verification-form' }));
        });

        expect(screen.getByText('Not allowed.')).toBeTruthy();
        expect(mockOnUpdated).not.toHaveBeenCalled();
    });
});
