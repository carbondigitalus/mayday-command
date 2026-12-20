// NPM Modules
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import TicketDetailsForm from '@/components/molecules/forms/ticket/details.molecule';
import AccountContext from '@/utils/context/account.context';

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

/** A native select with one option per item it is given. Choosing `every` acts as HeroUI's "select all", and
 * choosing `nothing` as picking the chosen item again. */
jest.mock('@heroui/react', () => ({
    ...jest.requireActual('@heroui/react'),
    Select: ({
        children,
        isDisabled,
        label,
        onSelectionChange,
        selectedKeys,
        selectionMode
    }: {
        children?: React.ReactNode;
        isDisabled?: boolean;
        label?: string;
        onSelectionChange: (keys: 'all' | Set<string>) => void;
        selectedKeys: string[];
        selectionMode?: string;
    }) => (
        <select
            aria-label={label}
            disabled={isDisabled}
            multiple={selectionMode === 'multiple'}
            onChange={(event) => {
                const picked = Array.from(event.target.selectedOptions)
                    .map((option) => option.value)
                    .filter((value) => value !== 'nothing');

                onSelectionChange(picked.includes('every') ? 'all' : new Set(picked));
            }}
            value={selectionMode === 'multiple' ? selectedKeys : (selectedKeys[0] ?? '')}
        >
            <option value='every'>Every</option>
            <option value='nothing'>Nothing</option>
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
const agent = { ...customer, id: 'staff-1', role: AccountRole.PlatformAgent };
const ann = { firstName: 'Ann', id: 'staff-2', lastName: 'Agent' };

const ticket = {
    assignedAccount: null,
    assignedTeam: null,
    createdOn: new Date('2026-12-01T10:00:00Z'),
    id: 'ticket-1',
    organization: { id: 'o', name: 'Acme' },
    priority: TicketPriority.Normal,
    requester: { email: 'jane@example.com', firstName: 'Jane', id: 'b', lastName: 'Customer' },
    status: TicketStatus.Open,
    subject: 'Printer offline',
    ticketTagList: [{ id: 'ticket-tag-1', label: 'Needs parts' }],
    type: TicketType.General,
    updatedOn: new Date('2026-12-01T12:00:00Z')
};

function renderPanel(account: typeof customer | null, shown: Partial<typeof ticket> | Record<string, unknown> = {}) {
    const onSaved = jest.fn();
    const props = { onSaved, ticket: { ...ticket, ...shown } };
    const view = (current: typeof props) => (
        <AccountContext.Provider value={account}>
            <TicketDetailsForm {...current} />
        </AccountContext.Provider>
    );
    const { rerender } = render(view(props));

    return {
        onSaved,
        rerender: (next: Record<string, unknown>) => rerender(view({ ...props, ticket: { ...ticket, ...next } }))
    };
}

function choose(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

/** The body of the request made last, once `count` have been made. */
async function lastPatch() {
    await waitFor(() => expect(mockAxios.mock.calls.filter(([config]) => config.method === 'patch')).toHaveLength(1));

    return mockAxios.mock.calls.find(([config]) => config.method === 'patch')[0];
}

describe('TicketDetailsForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockImplementation(({ method, url }: { method: string; url: string }) => {
            if (method === 'patch') {
                return Promise.resolve({ data: { data: { ...ticket, priority: TicketPriority.Urgent } } });
            }

            if (url.endsWith('/ticket-tag')) {
                return Promise.resolve({
                    data: {
                        data: [
                            { id: 'ticket-tag-1', label: 'Needs parts' },
                            { id: 'ticket-tag-2', label: 'Other' }
                        ]
                    }
                });
            }

            if (url.includes('/team/')) {
                return Promise.resolve({ data: { data: { accountList: [ann] } } });
            }

            return Promise.resolve({
                data: {
                    data: [
                        { id: 'team-1', isActive: true, name: 'IT' },
                        { id: 'team-2', isActive: false, name: 'Old' }
                    ]
                }
            });
        });
    });

    describe('as a customer', () => {
        it('shows the details, and loads nothing', () => {
            renderPanel(customer);

            const panel = screen.getByRole('complementary', { name: 'Ticket details' });

            expect(within(panel).getByText('Acme')).toBeTruthy();
            expect(within(panel).getByText('jane@example.com')).toBeTruthy();
            expect(within(panel).getByText('Open')).toBeTruthy();
            expect(within(panel).getByText('General')).toBeTruthy();
            expect(within(panel).getByText('Nobody')).toBeTruthy();
            expect(within(panel).getByText('None')).toBeTruthy();
            expect(screen.queryByLabelText('Status')).toBeNull();
            expect(screen.queryByLabelText('Ticket Tags')).toBeNull();
            expect(mockAxios).not.toHaveBeenCalled();
        });

        it('shows the team and assignee by name', () => {
            renderPanel(customer, { assignedAccount: ann, assignedTeam: { id: 'team-1', name: 'IT' } });

            expect(screen.getByText('IT')).toBeTruthy();
            expect(screen.getByText('Ann Agent')).toBeTruthy();
        });

        it('changes the priority', async () => {
            const { onSaved } = renderPanel(customer);

            choose('Priority', 'urgent');

            expect((await lastPatch()).data).toEqual({ priority: 'urgent' });
            await waitFor(() => expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ priority: 'urgent' })));
        });

        it('ignores choosing the same priority again, or select-all', () => {
            renderPanel(customer);
            choose('Priority', 'nothing');
            choose('Priority', 'every');

            expect(mockAxios).not.toHaveBeenCalled();
        });

        it('closes an open ticket', async () => {
            renderPanel(customer);
            fireEvent.click(screen.getByRole('button', { name: 'Close Ticket' }));

            expect((await lastPatch()).data).toEqual({ status: 'closed' });
        });

        it.each([TicketStatus.Closed, TicketStatus.Resolved])('reopens a %s ticket', async (status) => {
            renderPanel(customer, { status });
            fireEvent.click(screen.getByRole('button', { name: 'Reopen Ticket' }));

            expect((await lastPatch()).data).toEqual({ status: 'open' });
        });

        it('can do nothing to a locked ticket', () => {
            renderPanel(customer, { status: TicketStatus.Locked });

            expect(screen.queryByRole('button', { name: /Ticket$/ })).toBeNull();
            expect(screen.queryByLabelText('Priority')).toBeNull();
            expect(screen.getByText('Normal')).toBeTruthy();
        });

        it('shows the API error', async () => {
            mockAxios.mockRejectedValue({ response: { data: { message: 'Locked' } } });
            renderPanel(customer);
            fireEvent.click(screen.getByRole('button', { name: 'Close Ticket' }));

            expect(await screen.findByRole('alert')).toBeTruthy();
        });
    });

    describe('as staff', () => {
        it('loads teams, ticket tags and assignees, and offers active teams only', async () => {
            renderPanel(agent, { assignedTeam: { id: 'team-1', name: 'IT' } });

            await waitFor(() => expect(screen.getByRole('option', { name: 'team-1' })).toBeTruthy());
            expect(screen.queryByRole('option', { name: 'team-2' })).toBeNull();
            await waitFor(() => expect(screen.getByRole('option', { name: 'staff-2' })).toBeTruthy());
            expect(screen.getByRole('option', { name: 'ticket-tag-2' })).toBeTruthy();
        });

        it.each([
            ['Status', 'pending', { status: 'pending' }],
            ['Priority', 'high', { priority: 'high' }],
            ['Type', 'bug', { type: 'bug' }]
        ])('saves a changed %s', async (label, value, body) => {
            renderPanel(agent);
            choose(label, value);

            expect((await lastPatch()).data).toEqual(body);
        });

        it('saves a team, and clears it with None', async () => {
            renderPanel(agent, { assignedTeam: { id: 'team-1', name: 'IT' } });
            await waitFor(() => expect(screen.getByRole('option', { name: 'team-1' })).toBeTruthy());
            choose('Team', 'none');

            expect((await lastPatch()).data).toEqual({ teamID: null });
        });

        it('offers Assign to me without a team, and saves the assignee', async () => {
            renderPanel(agent);

            expect(within(screen.getByLabelText('Assignee')).getByRole('option', { name: 'staff-1' })).toBeTruthy();

            choose('Assignee', 'staff-1');

            expect((await lastPatch()).data).toEqual({ assignedAccountID: 'staff-1' });
        });

        it('offers the current assignee even when they are not in the list', () => {
            renderPanel(agent, { assignedAccount: ann });

            expect(within(screen.getByLabelText('Assignee')).getByRole('option', { name: 'staff-2' })).toBeTruthy();
        });

        it('does not add an assignee twice, and reloads assignees when the team changes', async () => {
            const { rerender } = renderPanel(agent, { assignedAccount: ann, assignedTeam: { id: 'team-1' } });

            await waitFor(() =>
                expect(
                    within(screen.getByLabelText('Assignee')).getAllByRole('option', { name: 'staff-2' })
                ).toHaveLength(1)
            );

            mockAxios.mockClear();
            rerender({ assignedAccount: null, assignedTeam: null });
            await waitFor(() => expect(screen.queryByRole('option', { name: 'staff-2' })).toBeNull());
            expect(mockAxios).not.toHaveBeenCalled();
        });

        it('saves the whole set of ticket tags, or none for select-all', async () => {
            renderPanel(agent);
            await waitFor(() => expect(screen.getByRole('option', { name: 'ticket-tag-2' })).toBeTruthy());

            const ticketTags = screen.getByLabelText('Ticket Tags') as HTMLSelectElement;

            Array.from(ticketTags.options).forEach((option) => {
                option.selected = ['ticket-tag-1', 'ticket-tag-2'].includes(option.value);
            });
            fireEvent.change(ticketTags);

            expect((await lastPatch()).data).toEqual({ ticketTagIDList: ['ticket-tag-1', 'ticket-tag-2'] });

            mockAxios.mockClear();
            Array.from(ticketTags.options).forEach((option) => {
                option.selected = option.value === 'every';
            });
            fireEvent.change(ticketTags);

            await waitFor(() =>
                expect(mockAxios).toHaveBeenCalledWith(expect.objectContaining({ data: { ticketTagIDList: [] } }))
            );
        });

        it('keeps going when the lists fail to load', async () => {
            mockAxios.mockRejectedValue(new Error('down'));
            renderPanel(agent, { assignedTeam: { id: 'team-1' } });

            await waitFor(() => expect(console.log).toHaveBeenCalledTimes(3));
            expect(screen.getByLabelText('Status')).toBeTruthy();
        });
    });

    describe('in a deactivated organization', () => {
        const organization = { id: 'o', isActive: false, name: 'Acme' };

        it.each([TicketStatus.Open, TicketStatus.Resolved])(
            'offers a customer nothing to change on a ticket that is %s',
            (status) => {
                renderPanel(customer, { organization, status });

                expect(screen.queryByRole('button')).toBeNull();
                expect(screen.queryByLabelText('Priority')).toBeNull();
                expect(screen.getByText('Normal')).toBeTruthy();
            }
        );

        it('still lets staff change it', () => {
            renderPanel(agent, { organization });

            expect(screen.getByLabelText('Status')).toBeTruthy();
            expect(screen.getByLabelText('Priority')).toBeTruthy();
        });
    });
});
