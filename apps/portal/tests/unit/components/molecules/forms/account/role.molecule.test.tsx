// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AccountRoleForm from '@/components/molecules/forms/account/role.molecule';
import AccountContext from '@/utils/context/account.context';

/** Stands in for `axios`, which the form calls as a function with a config object. */
const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    __esModule: true,
    default: { reload: jest.fn() }
}));

jest.mock('@heroui/react', () => ({
    Alert: ({ description }: { description?: string }) => <div role='alert'>{description}</div>,
    Button: ({
        children,
        isDisabled,
        onPress
    }: {
        children?: React.ReactNode;
        isDisabled?: boolean;
        onPress?: () => void;
    }) => (
        <button disabled={isDisabled} onClick={onPress}>
            {children}
        </button>
    ),
    /** A native select. Choosing `every` or nothing acts as HeroUI's "select all" and cleared selections. */
    Select: ({
        children,
        label,
        onSelectionChange,
        selectedKeys
    }: {
        children?: React.ReactNode;
        label?: string;
        onSelectionChange: (keys: 'all' | Set<string>) => void;
        selectedKeys: string[];
    }) => (
        <select
            aria-label={label}
            onChange={(event) => {
                const { value } = event.target;

                onSelectionChange(value === 'every' ? 'all' : new Set(value ? [value] : []));
            }}
            value={selectedKeys[0] ?? ''}
        >
            <option value=''>None</option>
            <option value='every'>Every</option>
            <option value='platform:admin'>Platform Admin</option>
            <option value='platform:agent'>Platform Agent</option>
            <option value='none'>No platform role</option>
            {children}
        </select>
    ),
    SelectItem: () => null
}));

const onRoleChange = jest.fn();

/** Renders the form for account-2, with `account-1` signed in. */
function renderForm(role: AccountRole | null = AccountRole.PlatformAgent, accountID = 'account-2') {
    render(
        <AccountContext.Provider value={{ email: 'admin@example.com', id: 'account-1', isActive: true, password: '' }}>
            <AccountRoleForm accountID={accountID} onRoleChange={onRoleChange} role={role} />
        </AccountContext.Provider>
    );
}

function choose(value: string) {
    fireEvent.change(screen.getByLabelText('Change platform role'), { target: { value } });
}

async function click(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
    });
}

function isSaveDisabled() {
    return screen.getByRole('button', { name: 'Save Role' }).hasAttribute('disabled');
}

describe('AccountRoleForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockAxios.mockResolvedValue({});
    });

    it('only enables Save for a different role', () => {
        renderForm();

        expect(isSaveDisabled()).toBe(true);

        choose(AccountRole.PlatformAdmin);
        expect(isSaveDisabled()).toBe(false);

        choose('');
        choose('every');
        expect(isSaveDisabled()).toBe(false);

        choose(AccountRole.PlatformAgent);
        expect(isSaveDisabled()).toBe(true);
    });

    it('saves a change between platform roles without asking', async () => {
        renderForm();
        choose(AccountRole.PlatformAdmin);

        await click('Save Role');

        expect(mockAxios).toHaveBeenCalledWith({
            data: { role: AccountRole.PlatformAdmin },
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin/account-2/role`,
            withCredentials: true
        });
        expect(onRoleChange).toHaveBeenCalledWith(AccountRole.PlatformAdmin);
        expect(Router.reload).not.toHaveBeenCalled();
    });

    it('gives an account with no role one', async () => {
        renderForm(null);
        choose(AccountRole.PlatformAgent);

        await click('Save Role');

        expect(onRoleChange).toHaveBeenCalledWith(AccountRole.PlatformAgent);
    });

    it('asks before taking someone out of the platform staff', async () => {
        renderForm();
        choose('none');

        await click('Save Role');

        expect(screen.getByText(/removed from every department/)).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();

        await click('Yes, Change Role');

        expect(mockAxios).toHaveBeenCalledWith(expect.objectContaining({ data: { role: null } }));
        expect(onRoleChange).toHaveBeenCalledWith(null);
        expect(screen.queryByText(/removed from every department/)).toBeNull();
    });

    it('puts the role back when the change is cancelled', async () => {
        renderForm();
        choose('none');
        await click('Save Role');

        await click('Cancel');

        expect(mockAxios).not.toHaveBeenCalled();
        expect(isSaveDisabled()).toBe(true);
    });

    it('reloads the page when you change your own role', async () => {
        renderForm(AccountRole.PlatformAdmin, 'account-1');
        choose(AccountRole.PlatformAgent);

        await click('Save Role');

        expect(Router.reload).toHaveBeenCalled();
        expect(onRoleChange).not.toHaveBeenCalled();
    });

    it("shows the API's refusal and keeps the old role", async () => {
        const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockRejectedValueOnce({
            response: { data: { message: 'The install must keep at least one platform admin.' }, status: 403 }
        });
        renderForm(AccountRole.PlatformAdmin);
        choose(AccountRole.PlatformAgent);

        await click('Save Role');

        expect(screen.getByRole('alert').textContent).toBe('The install must keep at least one platform admin.');
        expect(onRoleChange).not.toHaveBeenCalled();
        expect(isSaveDisabled()).toBe(true);
        log.mockRestore();
    });
});
