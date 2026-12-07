// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import { activeStatusFilter, myDepartmentsFilter } from '@mayday-command/utils/constants/ticket.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import TicketList from '@/components/organisms/ticket.list';
import AccountContext from '@/utils/context/account.context';

/** Stands in for `axios`, which the list calls as a function with a config object. */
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

/** A native select with one option per item the list gives it, so a test can choose by key. Choosing `every` acts as
 * HeroUI's "select all" value. */
jest.mock('@heroui/react', () => ({
    ...jest.requireActual('@heroui/react'),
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

                onSelectionChange(value === 'every' ? 'all' : new Set([value]));
            }}
            value={selectedKeys[0] ?? ''}
        >
            <option value=''>None</option>
            <option value='every'>Every</option>
            {React.Children.toArray(children).map((child) => {
                const key = String((child as React.ReactElement).key).replace(/^\.\$/, '');

                return (
                    <option key={key} value={key}>
                        {key}
                    </option>
                );
            })}
        </select>
    ),
    SelectItem: () => null
}));

const customer = {
    email: 'jane@example.com',
    id: 'account-1',
    isActive: true,
    password: '',
    role: AccountRole.OrganizationMember
};
const agent = { ...customer, id: 'account-2', role: AccountRole.PlatformAgent };

const tickets = [
    {
        assignedAccount: { firstName: 'Ada', id: 'account-2', lastName: 'Agent' },
        assignedDepartment: { code: 'billing', id: 'dept-1', name: 'Billing' },
        id: 'ticket-1',
        number: 1042,
        organization: { id: 'org-1', name: 'Acme' },
        priority: TicketPriority.Urgent,
        requester: { firstName: 'Jane', id: 'account-1', lastName: 'Doe' },
        status: TicketStatus.Open,
        subject: 'Printer offline',
        updatedOn: '2026-12-03T12:00:00.000Z'
    },
    { id: 'ticket-2', number: 1043, subject: 'Lights flicker' }
];

/** The API's answer for one page of tickets. */
function answer(data: object[], total = data.length, page = 1) {
    return { data: { data: { data, limit: 25, page, total } } };
}

/** The request for tickets with `params`. */
function request(params: object) {
    return {
        method: 'get',
        params: {
            assignee: undefined,
            departmentID: undefined,
            limit: 25,
            organizationID: undefined,
            page: 1,
            priority: undefined,
            search: undefined,
            status: undefined,
            tagID: undefined,
            type: undefined,
            ...params
        },
        url: `${process.env.NEXT_PUBLIC_API_URL}/ticket`,
        withCredentials: true
    };
}

/** Renders the list for `account` and lets its first load finish. */
async function renderList(account = customer, view?: 'all' | 'department' | 'mine') {
    await act(async () => {
        render(
            <AccountContext.Provider value={account}>
                <TicketList view={view} />
            </AccountContext.Provider>
        );
    });
}

function choose(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

async function submit() {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'Find tickets' }));
    });
}

async function click(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
    });
}

describe('TicketList', () => {
    let log: jest.SpyInstance;

    beforeEach(() => {
        mockAxios.mockReset();
        log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        log.mockRestore();
    });

    describe('loading tickets', () => {
        it('shows each ticket in a row, with dashes where nobody is named', async () => {
            mockAxios.mockResolvedValueOnce(answer(tickets));

            await renderList();

            expect(mockAxios).toHaveBeenCalledTimes(1);
            expect(mockAxios).toHaveBeenCalledWith(request({}));
            expect(
                screen
                    .getAllByRole('row')
                    .slice(1)
                    .map((row) => Array.from(row.children).map((cell) => cell.textContent))
            ).toEqual([
                ['1042', 'Printer offline', 'Open', 'Urgent', 'Acme', 'Jane Doe', 'Ada Agent', '12/3/2026'],
                ['1043', 'Lights flicker', '', '', '', '—', '—', '']
            ]);
        });

        it('adds a department column in the department view, with a dash where there is none', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                Promise.resolve(url.endsWith('/ticket') ? answer(tickets) : { data: { data: [] } })
            );

            await renderList(agent, 'department');

            expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
                '#',
                'Subject',
                'Status',
                'Priority',
                'Organization',
                'Department',
                'Requester',
                'Assignee',
                'Last activity'
            ]);
            expect(
                screen
                    .getAllByRole('row')
                    .slice(1)
                    .map((row) => Array.from(row.children).map((cell) => cell.textContent))
            ).toEqual([
                ['1042', 'Printer offline', 'Open', 'Urgent', 'Acme', 'Billing', 'Jane Doe', 'Ada Agent', '12/3/2026'],
                ['1043', 'Lights flicker', '', '', '', '—', '—', '—', '']
            ]);
        });

        it('says it is loading until the answer arrives', () => {
            mockAxios.mockReturnValueOnce(new Promise(() => undefined));

            render(<TicketList />);

            expect(screen.getByText('Loading tickets...')).toBeTruthy();
        });

        it('says when no ticket matches', async () => {
            mockAxios.mockResolvedValueOnce(answer([]));

            await renderList();

            expect(screen.getByText('No tickets match that search.')).toBeTruthy();
        });

        it('links to the create page', async () => {
            mockAxios.mockResolvedValueOnce(answer([]));

            await renderList();

            expect(screen.getByRole('link', { name: 'Create Ticket' }).getAttribute('href')).toBe('/ticket/create');
        });

        it('shows an error, and no empty message, when the load fails', async () => {
            mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Forbidden resource' } } });

            await renderList();

            expect(screen.getByText('Forbidden resource')).toBeTruthy();
            expect(screen.queryByText('No tickets match that search.')).toBeNull();
        });
    });

    describe('views', () => {
        it('starts the all view with no filters, titled Tickets', async () => {
            mockAxios.mockResolvedValue(answer(tickets));

            await renderList(customer, 'all');

            expect(screen.getByRole('heading', { name: 'Tickets' })).toBeTruthy();
            expect(mockAxios).toHaveBeenCalledWith(request({}));
        });

        it('starts the department view with active tickets of my departments, titled Department Tickets', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                Promise.resolve(url.endsWith('/ticket') ? answer(tickets) : { data: { data: [] } })
            );

            await renderList(agent, 'department');

            expect(screen.getByRole('heading', { name: 'Department Tickets' })).toBeTruthy();
            expect(mockAxios).toHaveBeenCalledWith(
                request({ departmentID: myDepartmentsFilter, status: activeStatusFilter })
            );
            expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe(activeStatusFilter);
        });
    });

    describe('my tickets view', () => {
        it('starts with my active tickets, titled My Tickets, and puts them back with Reset', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                Promise.resolve(url.endsWith('/ticket') ? answer(tickets) : { data: { data: [] } })
            );

            await renderList(agent, 'mine');

            expect(screen.getByRole('heading', { name: 'My Tickets' })).toBeTruthy();
            expect(mockAxios).toHaveBeenCalledWith(request({ assignee: 'mine', status: activeStatusFilter }));
            expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe(activeStatusFilter);

            choose('Status', 'any');
            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
            });

            expect(mockAxios).toHaveBeenLastCalledWith(request({ assignee: 'mine', status: activeStatusFilter }));
        });

        it('leaves out the assignee filter and column, which would only ever show me', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                Promise.resolve(url.endsWith('/ticket') ? answer(tickets) : { data: { data: [] } })
            );

            await renderList(agent, 'mine');

            expect(screen.queryByLabelText('Assignee')).toBeNull();
            expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
                '#',
                'Subject',
                'Status',
                'Priority',
                'Organization',
                'Requester',
                'Last activity'
            ]);
            expect(
                screen
                    .getAllByRole('row')
                    .slice(1)
                    .map((row) => Array.from(row.children).map((cell) => cell.textContent))
            ).toEqual([
                ['1042', 'Printer offline', 'Open', 'Urgent', 'Acme', 'Jane Doe', '12/3/2026'],
                ['1043', 'Lights flicker', '', '', '', '—', '']
            ]);
        });
    });

    describe('department filter', () => {
        /** Answers each request the department view makes for staff. */
        function answerDepartmentView({ url }: { url: string }) {
            if (url.endsWith('/department/mine')) {
                return Promise.resolve({ data: { data: [{ code: 'billing', id: 'dept-1', name: 'Billing' }] } });
            }

            return Promise.resolve(url.endsWith('/ticket') ? answer(tickets) : { data: { data: [] } });
        }

        it('offers all my departments and each of mine to staff in the department view', async () => {
            mockAxios.mockImplementation(answerDepartmentView);

            await renderList(agent, 'department');

            expect(mockAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/department/mine`,
                withCredentials: true
            });

            const select = screen.getByLabelText('Department') as HTMLSelectElement;

            expect(select.value).toBe(myDepartmentsFilter);
            expect(Array.from(select.options).map((option) => option.value)).toEqual(
                expect.arrayContaining([myDepartmentsFilter, 'dept-1'])
            );
            expect(Array.from(select.options).map((option) => option.value)).not.toContain('any');

            choose('Department', 'dept-1');
            await submit();

            expect(mockAxios).toHaveBeenLastCalledWith(request({ departmentID: 'dept-1', status: activeStatusFilter }));

            choose('Department', myDepartmentsFilter);
            await submit();

            expect(mockAxios).toHaveBeenLastCalledWith(
                request({ departmentID: myDepartmentsFilter, status: activeStatusFilter })
            );
        });

        it('is not offered in the all view', async () => {
            mockAxios.mockImplementation(answerDepartmentView);

            await renderList(agent, 'all');

            expect(screen.queryByLabelText('Department')).toBeNull();
            expect(mockAxios).not.toHaveBeenCalledWith(
                expect.objectContaining({ url: expect.stringContaining('/department') })
            );
        });

        it('is not offered to customers, who belong to no department', async () => {
            mockAxios.mockImplementation(answerDepartmentView);

            await renderList(customer, 'department');

            expect(screen.queryByLabelText('Department')).toBeNull();
            expect(mockAxios).not.toHaveBeenCalledWith(
                expect.objectContaining({ url: expect.stringContaining('/department') })
            );
        });

        it('carries on without the department list when it fails to load', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                url.endsWith('/department/mine')
                    ? Promise.reject(new Error('down'))
                    : Promise.resolve(url.endsWith('/ticket') ? answer(tickets) : { data: { data: [] } })
            );

            await renderList(agent, 'department');

            expect(screen.getByLabelText('Department')).toBeTruthy();
            expect(screen.getByText('Printer offline')).toBeTruthy();
        });
    });

    describe('filters', () => {
        it('offers customers only search, status, priority and type', async () => {
            mockAxios.mockResolvedValue(answer(tickets));

            await renderList();

            expect(screen.getByLabelText('Status')).toBeTruthy();
            expect(screen.getByLabelText('Priority')).toBeTruthy();
            expect(screen.getByLabelText('Type')).toBeTruthy();
            expect(screen.queryByLabelText('Organization')).toBeNull();
            expect(screen.queryByLabelText('Assignee')).toBeNull();
            expect(screen.queryByLabelText('Tag')).toBeNull();
            expect(mockAxios).toHaveBeenCalledTimes(1);
        });

        it('searches with every filter staff set, and clears one by choosing Any', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                Promise.resolve(
                    url.endsWith('/organization')
                        ? { data: { data: [{ id: 'org-1', name: 'Acme' }] } }
                        : url.endsWith('/tag')
                          ? { data: { data: [{ id: 'tag-1', label: 'Needs parts' }] } }
                          : answer(tickets)
                )
            );
            await renderList(agent);

            expect(mockAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization`,
                withCredentials: true
            });

            fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: ' #1042 ' } });
            choose('Status', TicketStatus.Pending);
            choose('Priority', TicketPriority.High);
            choose('Type', TicketType.Bug);
            choose('Organization', 'org-1');
            choose('Assignee', 'mine');
            choose('Tag', 'tag-1');
            await submit();

            expect(mockAxios).toHaveBeenLastCalledWith(
                request({
                    assignee: 'mine',
                    organizationID: 'org-1',
                    priority: TicketPriority.High,
                    search: '#1042',
                    status: TicketStatus.Pending,
                    tagID: 'tag-1',
                    type: TicketType.Bug
                })
            );

            choose('Status', 'any');
            choose('Priority', 'every');
            choose('Type', 'any');
            choose('Organization', '');
            choose('Tag', '');
            await submit();

            expect(mockAxios).toHaveBeenLastCalledWith(request({ assignee: 'mine', search: '#1042' }));
        });

        it('offers Active among the statuses, to every role, and searches with it', async () => {
            mockAxios.mockResolvedValue(answer(tickets));
            await renderList();

            choose('Status', activeStatusFilter);
            await submit();

            expect(mockAxios).toHaveBeenLastCalledWith(request({ status: activeStatusFilter }));
        });

        it('carries on without the organization and tag filters when their lists fail to load', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                url.endsWith('/organization') || url.endsWith('/tag')
                    ? Promise.reject(new Error('down'))
                    : Promise.resolve(answer(tickets))
            );

            await renderList(agent);

            expect(screen.getByLabelText('Organization')).toBeTruthy();
            expect(screen.getByLabelText('Tag')).toBeTruthy();
            expect(screen.getByText('Printer offline')).toBeTruthy();
        });
    });

    describe('empty states', () => {
        /** Answers the department view's requests, with `departments` as the account's own. */
        function answerWith(departments: object[], ticketList: object[]) {
            return ({ url }: { url: string }) =>
                Promise.resolve(
                    url.endsWith('/department/mine')
                        ? { data: { data: departments } }
                        : url.endsWith('/ticket')
                          ? answer(ticketList)
                          : { data: { data: [] } }
                );
        }

        it('tells a staff member in no department so, in the department view', async () => {
            mockAxios.mockImplementation(answerWith([], []));

            await renderList(agent, 'department');

            expect(screen.getByText(/You aren't in any department yet/)).toBeTruthy();
            expect(screen.queryByText('No tickets match that search.')).toBeNull();
        });

        it('says no tickets match, not that they are in no department, when they are in one', async () => {
            mockAxios.mockImplementation(answerWith([{ code: 'billing', id: 'dept-1', name: 'Billing' }], []));

            await renderList(agent, 'department');

            expect(screen.getByText('No tickets match that search.')).toBeTruthy();
            expect(screen.queryByText(/You aren't in any department yet/)).toBeNull();
        });

        it('does not claim they are in no department when the department list fails to load', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                url.endsWith('/department/mine')
                    ? Promise.reject(new Error('down'))
                    : Promise.resolve(url.endsWith('/ticket') ? answer([]) : { data: { data: [] } })
            );

            await renderList(agent, 'department');

            expect(screen.getByText('No tickets match that search.')).toBeTruthy();
        });

        it('never says they are in no department in the all view', async () => {
            mockAxios.mockImplementation(answerWith([], []));

            await renderList(agent, 'all');

            expect(screen.getByText('No tickets match that search.')).toBeTruthy();
        });

        it('shows a customer a notice instead of the department list, and asks for nothing', async () => {
            mockAxios.mockImplementation(answerWith([], tickets));

            await renderList(customer, 'department');

            expect(screen.getByRole('heading', { name: 'Department Tickets' })).toBeTruthy();
            expect(screen.getByText(/Department tickets are for the staff who work them/)).toBeTruthy();
            expect(screen.getByRole('link', { name: 'Tickets' }).getAttribute('href')).toBe('/ticket');
            expect(screen.queryByRole('form', { name: 'Find tickets' })).toBeNull();
            expect(mockAxios).not.toHaveBeenCalled();
        });

        it('shows a customer a notice instead of my tickets, and asks for nothing', async () => {
            mockAxios.mockImplementation(answerWith([], tickets));

            await renderList(customer, 'mine');

            expect(screen.getByRole('heading', { name: 'My Tickets' })).toBeTruthy();
            expect(screen.getByText(/Tickets are assigned to the staff who work them/)).toBeTruthy();
            expect(screen.getByRole('link', { name: 'Tickets' }).getAttribute('href')).toBe('/ticket');
            expect(screen.queryByRole('form', { name: 'Find tickets' })).toBeNull();
            expect(mockAxios).not.toHaveBeenCalled();
        });
    });

    describe('reset', () => {
        it('puts the all view back to no filters and searches again', async () => {
            mockAxios.mockResolvedValue(answer(tickets));
            await renderList(customer, 'all');

            fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: 'printer' } });
            choose('Priority', TicketPriority.High);
            await submit();

            expect(mockAxios).toHaveBeenLastCalledWith(request({ priority: TicketPriority.High, search: 'printer' }));

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
            });

            expect(mockAxios).toHaveBeenLastCalledWith(request({}));
            expect((screen.getByRole('textbox', { name: 'Search' }) as HTMLInputElement).value).toBe('');
            expect((screen.getByLabelText('Priority') as HTMLSelectElement).value).toBe('');
        });

        it('puts the department view back to active tickets of all my departments', async () => {
            mockAxios.mockImplementation(({ url }: { url: string }) =>
                Promise.resolve(
                    url.endsWith('/department/mine')
                        ? { data: { data: [{ code: 'billing', id: 'dept-1', name: 'Billing' }] } }
                        : url.endsWith('/ticket')
                          ? answer(tickets)
                          : { data: { data: [] } }
                )
            );
            await renderList(agent, 'department');

            choose('Department', 'dept-1');
            choose('Status', TicketStatus.Closed);
            await submit();

            expect(mockAxios).toHaveBeenLastCalledWith(
                request({ departmentID: 'dept-1', status: TicketStatus.Closed })
            );

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
            });

            expect(mockAxios).toHaveBeenLastCalledWith(
                request({ departmentID: myDepartmentsFilter, status: activeStatusFilter })
            );
            expect((screen.getByLabelText('Department') as HTMLSelectElement).value).toBe(myDepartmentsFilter);
            expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe(activeStatusFilter);
        });
    });

    describe('paging', () => {
        it('moves forward and back with the filters last searched, disabling the button at each end', async () => {
            mockAxios.mockResolvedValueOnce(answer(tickets, 30, 1));
            await renderList();
            choose('Status', TicketStatus.Open);
            mockAxios.mockResolvedValueOnce(answer(tickets, 30, 1));
            await submit();

            expect(screen.getByText('Page 1 of 2')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Previous' }).hasAttribute('disabled')).toBe(true);

            choose('Status', TicketStatus.Closed);
            mockAxios.mockResolvedValueOnce(answer(tickets, 30, 2));
            await click('Next');

            expect(mockAxios).toHaveBeenLastCalledWith(request({ page: 2, status: TicketStatus.Open }));
            expect(screen.getByText('Page 2 of 2')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Next' }).hasAttribute('disabled')).toBe(true);

            mockAxios.mockResolvedValueOnce(answer(tickets, 30, 1));
            await click('Previous');

            expect(mockAxios).toHaveBeenLastCalledWith(request({ page: 1, status: TicketStatus.Open }));
        });
    });
});
