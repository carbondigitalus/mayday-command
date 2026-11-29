// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountInvitesForm from '@/components/molecules/forms/account/invites.molecule';
import AccountContext from '@/utils/context/account.context';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isLoading, onPress, ...props }: any) => (
        <button onClick={onPress} {...props}>
            {isLoading ? 'Loading...' : children}
        </button>
    )
}));

const account: any = { id: 'acc-1' };

const invitationList = [
    {
        id: 'invite-1',
        role: { label: 'Organization Admin' },
        organization: { name: 'Acme Org' },
        invitedBy: { firstName: 'Jane', lastName: 'Doe' },
        expiresAt: '2026-12-01T00:00:00.000Z'
    },
    {
        id: 'invite-2',
        role: { label: 'Platform Admin' },
        invitedBy: { firstName: 'John', lastName: 'Smith' }
    }
];

function mockDefaultResponses() {
    mockedAxios.mockImplementation((config: any) => {
        if (config.method === 'get' && config.url.includes('/invitation/account/')) {
            return Promise.resolve({ data: { data: invitationList } });
        }
        return Promise.resolve({ data: {} });
    });
}

// jsdom's window.location is a non-configurable own property, so it cannot
// be stubbed/mocked. The accept assertion instead lets
// `window.location.reload()` run for real, silencing jsdom's expected "not
// implemented: navigation" console noise around it.
const withReloadNoiseSilenced = async (callback: () => Promise<void>) => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await callback();
    consoleErrorSpy.mockRestore();
};

describe('AccountInvitesForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('fetches the invitation list on mount', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/account/acc-1`,
                withCredentials: true
            });
        });

        it('does not fetch when the context has no account id', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={{} as any}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            expect(mockedAxios).not.toHaveBeenCalled();
            expect(screen.getByText('You have no pending invitations.')).toBeTruthy();
        });

        it('renders a row for each pending invitation', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByText('Acme Org')).toBeTruthy();
            expect(screen.getByText('Platform-wide')).toBeTruthy();
            expect(screen.getByText(/Organization Admin/)).toBeTruthy();
            expect(screen.getByText(/Jane Doe/)).toBeTruthy();
        });

        it('shows an empty state when there are no pending invitations', async () => {
            mockedAxios.mockImplementation(() => Promise.resolve({ data: { data: [] } }));

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByText('You have no pending invitations.')).toBeTruthy();
        });

        it('shows an error message when the fetch fails', async () => {
            mockedAxios.mockImplementation(() =>
                Promise.reject({
                    response: { data: { message: 'Forbidden.' } }
                })
            );

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByText('Forbidden.')).toBeTruthy();
        });
    });

    describe('handleAccept', () => {
        it('accepts the invitation and reloads the page', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ data: {} }));

            await withReloadNoiseSilenced(async () => {
                await act(async () => {
                    fireEvent.click(screen.getAllByText('Accept')[0]);
                });
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/invite-1/accept`,
                withCredentials: true
            });
        });

        it('shows an error message when accepting fails', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            mockedAxios.mockImplementationOnce(() =>
                Promise.reject({
                    response: { data: { message: 'Already responded.' } }
                })
            );

            await act(async () => {
                fireEvent.click(screen.getAllByText('Accept')[0]);
            });

            expect(screen.getByText('Already responded.')).toBeTruthy();
        });
    });

    describe('handleDecline', () => {
        it('declines the invitation and refetches the list', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ data: {} }));

            await act(async () => {
                fireEvent.click(screen.getAllByText('Decline')[0]);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/invite-1/decline`,
                withCredentials: true
            });
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/account/acc-1`,
                withCredentials: true
            });
        });

        it('shows an error message when declining fails', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountInvitesForm />
                    </AccountContext.Provider>
                );
            });

            mockedAxios.mockImplementationOnce(() => Promise.reject(new Error('Network Error')));

            await act(async () => {
                fireEvent.click(screen.getAllByText('Decline')[0]);
            });

            expect(screen.getByText('Unable to decline that invitation.')).toBeTruthy();
        });
    });
});
