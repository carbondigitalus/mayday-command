// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountDependentsForm from '@/components/molecules/forms/account/dependents.molecule';
import AccountContext from '@/utils/context/account.context';
import AccountType from '@mayday-command/utils/enums/AccountType.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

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
        <form aria-label='dependents-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} />
        </div>
    )
}));

const verifiedVeteran: any = {
    accountType: AccountType.Veteran,
    verifications: { veteran: { status: VerificationStatus.Verified } }
};

describe('AccountDependentsForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NEXT_PUBLIC_API_URL = 'https://api.veterandb.com';
    });

    it('shows a locked message for an unverified Veteran', () => {
        render(
            <AccountContext.Provider value={{ accountType: AccountType.Veteran, verifications: undefined } as any}>
                <AccountDependentsForm />
            </AccountContext.Provider>
        );

        expect(screen.getByText('Only verified Veteran accounts can invite a Dependent.')).toBeTruthy();
        expect(screen.queryByLabelText('Dependent Email')).toBeNull();
    });

    it('shows a locked message for a Civilian account', () => {
        render(
            <AccountContext.Provider value={{ accountType: AccountType.Civilian } as any}>
                <AccountDependentsForm />
            </AccountContext.Provider>
        );

        expect(screen.getByText('Only verified Veteran accounts can invite a Dependent.')).toBeTruthy();
    });

    it('renders the invite form for a verified Veteran', () => {
        render(
            <AccountContext.Provider value={verifiedVeteran}>
                <AccountDependentsForm />
            </AccountContext.Provider>
        );

        expect(screen.getByLabelText('Dependent First Name')).toBeTruthy();
        expect(screen.getByLabelText('Dependent Email')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Send Invite' })).toBeTruthy();
    });

    it('submits the invite (first name and email) and shows a success alert', async () => {
        mockedAxios.mockResolvedValue({});

        render(
            <AccountContext.Provider value={verifiedVeteran}>
                <AccountDependentsForm />
            </AccountContext.Provider>
        );

        fireEvent.change(screen.getByLabelText('Dependent First Name'), { target: { value: 'John' } });
        fireEvent.change(screen.getByLabelText('Dependent Email'), { target: { value: 'dep@b.com' } });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'dependents-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'post',
            url: 'https://api.veterandb.com/dependent-invite',
            data: { invitedFirstName: 'John', invitedEmail: 'dep@b.com' },
            withCredentials: true
        });
        expect(screen.getByText('Invitation Sent')).toBeTruthy();
        expect(screen.getByText('Invitation sent to dep@b.com.')).toBeTruthy();
    });

    it('shows an error alert when the request fails', async () => {
        mockedAxios.mockRejectedValue({ response: { data: { message: 'You must be a verified Veteran.' } } });

        render(
            <AccountContext.Provider value={verifiedVeteran}>
                <AccountDependentsForm />
            </AccountContext.Provider>
        );

        fireEvent.change(screen.getByLabelText('Dependent First Name'), { target: { value: 'John' } });
        fireEvent.change(screen.getByLabelText('Dependent Email'), { target: { value: 'dep@b.com' } });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'dependents-form' }));
        });

        expect(screen.getByText('You must be a verified Veteran.')).toBeTruthy();
    });
});
