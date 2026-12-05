// NPM Modules
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import DepartmentMembersForm from '@/components/molecules/forms/department/members.molecule';

/** Stands in for `axios`, which the form calls as a function with a config object. */
const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

/** HeroUI's button ripple loads its animation with a dynamic import, which Jest can't run. */
jest.mock('@heroui/ripple', () => ({
    Ripple: () => null,
    useRipple: () => ({ onClear: jest.fn(), onPress: jest.fn(), ripples: [] })
}));

const jane = {
    email: 'jane@example.com',
    firstName: 'Jane',
    id: 'account-1',
    isActive: true,
    lastName: 'Doe',
    password: '',
    role: AccountRole.PlatformAdmin
};
const john = {
    email: 'john@example.com',
    firstName: 'John',
    id: 'account-2',
    isActive: true,
    lastName: 'Roe',
    password: ''
};

const memberURL = `${process.env.NEXT_PUBLIC_API_URL}/department/member/dept-1`;

/** The search's answer holding `data`. */
function found(data: object[]) {
    return { data: { data: { data } } };
}

async function click(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
    });
}

async function search(term: string) {
    fireEvent.change(screen.getByRole('textbox', { name: 'Search platform staff' }), { target: { value: term } });
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'Find platform staff' }));
    });
}

/** The emails shown in the list called `name`. */
function emailsIn(name: string) {
    return within(screen.getByRole('list', { name }))
        .queryAllByText(/@example\.com/)
        .map((element) => element.textContent);
}

describe('DepartmentMembersForm', () => {
    let log: jest.SpyInstance;

    beforeEach(() => {
        mockAxios.mockReset();
        log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        log.mockRestore();
    });

    it('lists the members, or says there are none', () => {
        const { unmount } = render(<DepartmentMembersForm departmentID='dept-1' memberList={[jane]} />);

        expect(emailsIn('Members')).toEqual(['jane@example.com']);
        expect(screen.getByText('Platform Admin')).toBeTruthy();
        unmount();

        render(<DepartmentMembersForm departmentID='dept-1' memberList={[]} />);

        expect(screen.getByText('This department has no members yet.')).toBeTruthy();
    });

    it('searches active platform staff, leaving out members, and adds one', async () => {
        mockAxios.mockResolvedValueOnce(found([jane, john]));
        mockAxios.mockResolvedValueOnce({});
        render(<DepartmentMembersForm departmentID='dept-1' memberList={[jane]} />);

        await search(' jo ');

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            params: { isActive: 'true', isPlatformStaff: 'true', search: 'jo' },
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin`,
            withCredentials: true
        });
        expect(emailsIn('Search results')).toEqual(['john@example.com']);

        await click('Add john@example.com');

        expect(mockAxios).toHaveBeenLastCalledWith({
            data: { accountID: 'account-2' },
            method: 'post',
            url: memberURL,
            withCredentials: true
        });
        expect(emailsIn('Members')).toEqual(['jane@example.com', 'john@example.com']);
        expect(emailsIn('Search results')).toEqual([]);
        expect(screen.getByText('Everyone matching that search is already a member.')).toBeTruthy();
    });

    it('says when a search finds nobody', async () => {
        mockAxios.mockResolvedValueOnce(found([]));
        render(<DepartmentMembersForm departmentID='dept-1' memberList={[]} />);

        await search('');

        expect(mockAxios.mock.calls[0][0].params.search).toBeUndefined();
        expect(screen.getByText('No platform staff match that search.')).toBeTruthy();
    });

    it('removes a member only after confirming', async () => {
        mockAxios.mockResolvedValueOnce({});
        render(<DepartmentMembersForm departmentID='dept-1' memberList={[jane, john]} />);

        await click('Remove jane@example.com');
        await click('Cancel');
        expect(mockAxios).not.toHaveBeenCalled();

        await click('Remove jane@example.com');
        expect(screen.getByText(/will be unassigned/)).toBeTruthy();
        await click('Yes, Remove');

        expect(mockAxios).toHaveBeenCalledWith({
            data: { accountID: 'account-1' },
            method: 'delete',
            url: memberURL,
            withCredentials: true
        });
        expect(emailsIn('Members')).toEqual(['john@example.com']);
    });

    it("shows the API's message when a request fails, changing nothing", async () => {
        const refusal = (message: string) => ({ response: { data: { message } } });
        mockAxios.mockRejectedValueOnce(refusal('Search failed.'));
        mockAxios.mockResolvedValueOnce(found([john]));
        mockAxios.mockRejectedValueOnce(refusal('That account is already in this department.'));
        mockAxios.mockRejectedValueOnce(refusal('That account is not in this department.'));
        render(<DepartmentMembersForm departmentID='dept-1' memberList={[jane]} />);

        await search('john');
        expect(screen.getByText('Search failed.')).toBeTruthy();

        await search('john');
        await click('Add john@example.com');
        expect(screen.getByText('That account is already in this department.')).toBeTruthy();

        await click('Remove jane@example.com');
        await click('Yes, Remove');
        expect(screen.getByText('That account is not in this department.')).toBeTruthy();
        expect(emailsIn('Members')).toEqual(['jane@example.com']);
    });
});
