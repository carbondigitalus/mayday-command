// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AdminAccountDetailPage from '../../../../../src/pages/admin/accounts/[id]';

/** Stands in for `axios`, which the page calls as a function with a config object. */
const mockAxios = jest.fn();

/** The query of the router the page is given. A test changes it to act as Next filling in the ID. */
let mockQuery: { id?: string } = {};

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    withRouter: (Component: React.ComponentType<{ router: { query: { id?: string } } }>) =>
        function MockWithRouter() {
            return <Component router={{ query: mockQuery }} />;
        }
}));

jest.mock('@heroui/react', () => ({
    Alert: ({ description, title }: { description?: string; title?: string }) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress }: { children?: React.ReactNode; onPress?: () => void }) => (
        <button onClick={onPress}>{children}</button>
    ),
    Chip: ({ children }: { children?: React.ReactNode }) => <span data-testid='chip'>{children}</span>
}));

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../../src/components/molecules/forms/organization/member-role.molecule', () => ({
    __esModule: true,
    default: ({
        onError,
        onRoleChange
    }: {
        onError: (errorMessage: string) => void;
        onRoleChange: (role: string) => void;
    }) => (
        <>
            <button onClick={() => onRoleChange('organization:admin')}>change member role</button>
            <button onClick={() => onError('The last admin stays.')}>refuse member role</button>
        </>
    )
}));

jest.mock('../../../../../src/components/molecules/forms/account/role.molecule', () => ({
    __esModule: true,
    default: ({ onRoleChange }: { onRoleChange: (role: string) => void }) => (
        <button onClick={() => onRoleChange('platform:agent')}>change role</button>
    )
}));

const account = {
    email: 'jane@example.com',
    firstName: 'Jane',
    id: 'account-1',
    isActive: true,
    lastName: 'Doe',
    membershipList: [
        { organization: { id: 'organization-1', name: 'Example Organization' }, role: AccountRole.OrganizationMember }
    ],
    role: AccountRole.PlatformAdmin
};

const accountURL = `${process.env.NEXT_PUBLIC_API_URL}/account/admin/account-1`;

/** The API's `{ data }` answer holding `value`. */
function answer(value: object) {
    return { data: { data: value } };
}

/** Renders the page for account-1 and lets its load finish. */
async function renderPage() {
    mockQuery = { id: 'account-1' };

    await act(async () => {
        render(<AdminAccountDetailPage />);
    });
}

async function click(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
    });
}

describe('AdminAccountDetailPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
        mockQuery = {};
    });

    describe('loading the account', () => {
        it('shows the account with its role, status and organizations', async () => {
            mockAxios.mockResolvedValueOnce(answer(account));

            await renderPage();

            expect(mockAxios).toHaveBeenCalledWith({ method: 'get', url: accountURL, withCredentials: true });
            expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Jane Doe');
            expect(screen.getByText('jane@example.com')).toBeTruthy();
            expect(screen.getByText('Platform Admin')).toBeTruthy();
            expect(screen.getByTestId('chip').textContent).toBe('Active');
            expect(screen.getByText('Example Organization')).toBeTruthy();
        });

        it('says when there is no role and no organization', async () => {
            mockAxios.mockResolvedValueOnce(
                answer({ ...account, isActive: false, membershipList: undefined, role: undefined })
            );

            await renderPage();

            expect(screen.getByText('No platform role')).toBeTruthy();
            expect(screen.getByTestId('chip').textContent).toBe('Deactivated');
            expect(screen.getByText('This account does not belong to any organizations.')).toBeTruthy();
        });

        it('waits for the ID, then loads once Next fills it in', async () => {
            mockAxios.mockResolvedValueOnce(answer(account));
            const { rerender } = render(<AdminAccountDetailPage />);

            expect(mockAxios).not.toHaveBeenCalled();
            expect(screen.getByText('Loading account...')).toBeTruthy();

            mockQuery = { id: 'account-1' };
            await act(async () => {
                rerender(<AdminAccountDetailPage />);
            });

            expect(mockAxios).toHaveBeenCalledTimes(1);
            expect(screen.getByText('jane@example.com')).toBeTruthy();
        });

        it.each([
            [{ response: { data: { message: 'Account not found.' } } }, 'Account not found.'],
            [{}, 'Unable to load this account.']
        ])('shows an error when the load fails', async (error, message) => {
            mockAxios.mockRejectedValueOnce(error);

            await renderPage();

            expect(screen.getByText(message)).toBeTruthy();
            expect(screen.queryByText('Loading account...')).toBeNull();
        });
    });

    it('shows the new role once the role form saves it', async () => {
        mockAxios.mockResolvedValueOnce(answer(account));
        await renderPage();

        await click('change role');

        expect(screen.getByText('Platform Agent')).toBeTruthy();
    });

    describe('organization roles', () => {
        it('shows the role held in each organization, and the new one once saved', async () => {
            mockAxios.mockResolvedValueOnce(answer(account));
            await renderPage();

            expect(screen.getByText('Organization Member')).toBeTruthy();

            await click('change member role');

            expect(screen.getByText('Organization Admin')).toBeTruthy();
            expect(screen.queryByText('Organization Member')).toBeNull();
        });

        it("shows the API's refusal", async () => {
            mockAxios.mockResolvedValueOnce(answer(account));
            await renderPage();

            await click('refuse member role');

            expect(screen.getByText('The last admin stays.')).toBeTruthy();
        });
    });

    describe('activating and deactivating', () => {
        it('keeps the organizations, which the reply leaves out', async () => {
            mockAxios.mockResolvedValueOnce(answer(account));
            mockAxios.mockResolvedValueOnce(answer({ id: account.id, isActive: false }));
            await renderPage();

            await click('Deactivate');

            expect(screen.getByText('Example Organization')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Reactivate' })).toBeTruthy();
        });

        it.each([
            ['Deactivate', true, 'deactivate', 'Reactivate'],
            ['Reactivate', false, 'activate', 'Deactivate']
        ])('%s sends the request and shows the result', async (button, isActive, action, nextButton) => {
            mockAxios.mockResolvedValueOnce(answer({ ...account, isActive }));
            mockAxios.mockResolvedValueOnce(answer({ ...account, isActive: !isActive }));
            await renderPage();

            await click(button);

            expect(mockAxios).toHaveBeenLastCalledWith({
                method: 'patch',
                url: `${accountURL}/${action}`,
                withCredentials: true
            });
            expect(screen.getByRole('button', { name: nextButton })).toBeTruthy();
        });

        it.each([
            [{ response: { data: { message: 'You cannot deactivate yourself.' } } }, 'You cannot deactivate yourself.'],
            [{}, 'Unable to deactivate this account.']
        ])('shows an error when it fails, leaving the account as it was', async (error, message) => {
            mockAxios.mockResolvedValueOnce(answer(account));
            mockAxios.mockRejectedValueOnce(error);
            await renderPage();

            await click('Deactivate');

            expect(screen.getByText(message)).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Deactivate' })).toBeTruthy();
        });
    });
});
