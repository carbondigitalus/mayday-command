// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AdminAccountsPage from '../../../../../src/pages/admin/accounts';

/** Stands in for `axios`, which the page calls as a function with a config object. */
const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('@heroui/react', () => ({
    Alert: ({ description, title }: { description?: string; title?: string }) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({
        children,
        isDisabled,
        onPress,
        type
    }: {
        children?: React.ReactNode;
        isDisabled?: boolean;
        onPress?: () => void;
        type?: 'button' | 'submit';
    }) => (
        <button disabled={isDisabled} onClick={onPress} type={type}>
            {children}
        </button>
    ),
    Chip: ({ children }: { children?: React.ReactNode }) => <span data-testid='chip'>{children}</span>,
    Form: ({ children, onSubmit }: { children?: React.ReactNode; onSubmit?: React.FormEventHandler }) => (
        <form aria-label='account-search' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({
        label,
        onValueChange,
        value
    }: {
        label?: string;
        onValueChange: (value: string) => void;
        value?: string;
    }) => <input aria-label={label} onChange={(event) => onValueChange(event.target.value)} value={value} />,
    Link: ({ children, href }: { children?: React.ReactNode; href?: string }) => <a href={href}>{children}</a>,
    /** A native select. Choosing `every` acts as HeroUI's "select all" value. */
    Select: ({
        label,
        onSelectionChange,
        selectedKeys
    }: {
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
            <option value=''>All</option>
            <option value='every'>Every</option>
            <option value='true'>Active</option>
            <option value='false'>Deactivated</option>
        </select>
    ),
    SelectItem: () => null
}));

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

const accounts = [
    {
        email: 'jane@example.com',
        firstName: 'Jane',
        id: 'account-1',
        isActive: true,
        lastName: 'Doe',
        role: AccountRole.PlatformAdmin
    },
    { email: 'john@example.com', firstName: 'John', id: 'account-2', isActive: false, lastName: 'Roe' }
];

/** The API's answer for one page of accounts. */
function answer(data: object[], total = data.length, page = 1) {
    return { data: { data: { data, page, total } } };
}

/** The request the page makes for `params`. */
function request(params: { isActive?: string; page: number; search?: string }) {
    return {
        method: 'get',
        params: { isActive: undefined, limit: 25, search: undefined, ...params },
        url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin`,
        withCredentials: true
    };
}

/** Renders the page and lets its first load finish. */
async function renderPage() {
    await act(async () => {
        render(<AdminAccountsPage />);
    });
}

async function click(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
    });
}

describe('AdminAccountsPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
    });

    describe('loading accounts', () => {
        it('lists each account with its link, role and status', async () => {
            mockAxios.mockResolvedValueOnce(answer(accounts));

            await renderPage();

            expect(mockAxios).toHaveBeenCalledWith(request({ page: 1 }));
            expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
                '/admin/accounts/account-1',
                '/admin/accounts/account-2'
            ]);
            expect(screen.getByText('Platform Admin')).toBeTruthy();
            expect(screen.getByText('No platform role')).toBeTruthy();
            expect(screen.getAllByTestId('chip').map((chip) => chip.textContent)).toEqual(['Active', 'Deactivated']);
            expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
        });

        it('says it is loading until the answer arrives', () => {
            mockAxios.mockReturnValueOnce(new Promise(() => undefined));

            render(<AdminAccountsPage />);

            expect(screen.getByText('Loading accounts...')).toBeTruthy();
        });

        it('says when no account matches', async () => {
            mockAxios.mockResolvedValueOnce(answer([]));

            await renderPage();

            expect(screen.getByText('No accounts match that search.')).toBeTruthy();
        });

        it.each([
            [{ response: { data: { message: 'Forbidden resource' } } }, 'Forbidden resource'],
            [{}, 'Unable to load accounts.']
        ])('shows an error when the load fails', async (error, message) => {
            const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
            mockAxios.mockRejectedValueOnce(error);

            await renderPage();

            expect(screen.getByText(message)).toBeTruthy();
            expect(log).toHaveBeenCalledWith('Error Received:\n', error);
            log.mockRestore();
        });
    });

    describe('searching', () => {
        it.each([
            ['true', 'true'],
            ['false', 'false'],
            ['', undefined],
            ['every', undefined]
        ])('sends the search text and the status choice "%s"', async (choice, isActive) => {
            mockAxios.mockResolvedValue(answer(accounts));
            await renderPage();

            fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'jane' } });
            fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'true' } });
            fireEvent.change(screen.getByLabelText('Status'), { target: { value: choice } });
            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'account-search' }));
            });

            expect(mockAxios).toHaveBeenLastCalledWith(request({ isActive, page: 1, search: 'jane' }));
        });
    });

    describe('paging', () => {
        it('moves forward and back, disabling the button at each end', async () => {
            mockAxios.mockResolvedValueOnce(answer(accounts, 30, 1));
            mockAxios.mockResolvedValueOnce(answer(accounts, 30, 2));
            mockAxios.mockResolvedValueOnce(answer(accounts, 30, 1));
            await renderPage();

            expect(screen.getByText('Page 1 of 2')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Previous' }).hasAttribute('disabled')).toBe(true);

            await click('Next');

            expect(mockAxios).toHaveBeenLastCalledWith(request({ page: 2 }));
            expect(screen.getByText('Page 2 of 2')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Next' }).hasAttribute('disabled')).toBe(true);

            await click('Previous');

            expect(mockAxios).toHaveBeenLastCalledWith(request({ page: 1 }));
            expect(screen.getByText('Page 1 of 2')).toBeTruthy();
        });
    });
});
