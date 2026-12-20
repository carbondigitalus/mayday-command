// NPM Modules
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import TicketCreateForm from '@/components/molecules/forms/ticket/create.molecule';
import AccountContext from '@/utils/context/account.context';

const mockAxios = jest.fn();
const mockPush = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: (...args: unknown[]) => mockPush(...args) }
}));

/** The rich text editor, which has its own tests, as a plain box holding the Markdown. */
jest.mock('@/components/molecules/message-editor.molecule', () => ({
    __esModule: true,
    default: ({
        errorMessage,
        label,
        onChange,
        value
    }: {
        errorMessage?: string;
        label: string;
        onChange: (markdown: string) => void;
        value: string;
    }) => (
        <>
            <textarea aria-label={label} onChange={(event) => onChange(event.target.value)} value={value} />
            {errorMessage && <p>{errorMessage}</p>}
        </>
    )
}));

/** HeroUI's button ripple loads its animation with a dynamic import, which Jest can't run. */
jest.mock('@heroui/ripple', () => ({
    Ripple: () => null,
    useRipple: () => ({ onClear: jest.fn(), onPress: jest.fn(), ripples: [] })
}));

/** A native select with one option per item the form gives it. Choosing `every` acts as HeroUI's "select all". */
jest.mock('@heroui/react', () => ({
    ...jest.requireActual('@heroui/react'),
    Select: ({
        children,
        errorMessage,
        label,
        onSelectionChange,
        selectedKeys,
        selectionMode
    }: {
        children?: React.ReactNode;
        errorMessage?: string;
        label?: string;
        onSelectionChange: (keys: 'all' | Set<string>) => void;
        selectedKeys: string[];
        selectionMode?: string;
    }) => (
        <>
            <select
                aria-label={label}
                multiple={selectionMode === 'multiple'}
                onChange={(event) => {
                    const picked = Array.from(event.target.selectedOptions).map((option) => option.value);

                    onSelectionChange(picked.includes('every') ? 'all' : new Set(picked));
                }}
                value={selectionMode === 'multiple' ? selectedKeys : (selectedKeys[0] ?? '')}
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
            {errorMessage && <p>{errorMessage}</p>}
        </>
    ),
    SelectItem: () => null
}));

const staff = {
    email: 'sam@example.com',
    firstName: 'Sam',
    id: 'staff-1',
    isActive: true,
    lastName: 'Staff',
    password: '',
    role: AccountRole.PlatformAgent
};
const members = [
    { ...staff, email: 'pat@example.com', firstName: 'Pat', id: 'member-1', lastName: 'Member' },
    { ...staff, email: 'solo@example.com', firstName: undefined, id: 'member-2', lastName: undefined },
    staff
];
const ticketTags = [
    { id: 'ticket-tag-1', label: 'Needs parts' },
    { id: 'ticket-tag-2', label: 'Urgent care' }
];
const organizations = [
    { id: 'org-1', name: 'Acme' },
    { id: 'org-2', name: 'Globex' }
];
const teams = [
    { id: 'team-1', isActive: true, name: 'IT' },
    { id: 'team-2', isActive: false, name: 'Old' }
];

/** Answers the two lists the form loads, and the create request with `createResult`. */
function stubAPI(
    orgList = organizations,
    createResult: () => Promise<unknown> = () => Promise.resolve({ data: { data: { id: 'ticket-9' } } })
) {
    mockAxios.mockImplementation(({ method, url }: { method: string; url: string }) => {
        if (method === 'post') {
            return createResult();
        }

        if (url.endsWith('/member')) {
            return Promise.resolve({ data: { data: members } });
        }

        if (url.endsWith('/ticket-tag')) {
            return Promise.resolve({ data: { data: ticketTags } });
        }

        if (url.includes('/team/')) {
            return Promise.resolve({ data: { data: { accountList: [members[0]] } } });
        }

        return Promise.resolve({ data: { data: url.endsWith('/team') ? teams : orgList } });
    });
}

async function renderForm(account: typeof staff | null = null) {
    render(
        <AccountContext.Provider value={account}>
            <TicketCreateForm />
        </AccountContext.Provider>
    );
    await waitFor(() => expect(screen.getByRole('option', { name: 'org-1' })).toBeTruthy());
}

function fill(subject = 'Printer', body = 'It stopped.') {
    fireEvent.change(screen.getByLabelText(/Subject/), { target: { value: subject } });
    fireEvent.change(screen.getByLabelText(/Message/), { target: { value: body } });
}

function choose(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(new RegExp(label)), { target: { value } });
}

function attach(files: File[]) {
    fireEvent.change(screen.getByLabelText(/Attachments/), { target: { files } });
}

/** Selects exactly `values` in the multiple select, as a person would, and reports the change. */
function pickTicketTags(select: HTMLSelectElement, values: string[]) {
    Array.from(select.options).forEach((option) => {
        option.selected = values.includes(option.value);
    });
    fireEvent.change(select);
}

function submit() {
    fireEvent.submit(screen.getByRole('form', { name: 'Create ticket' }));
}

describe('TicketCreateForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        stubAPI();
    });

    it('preselects the only organization', async () => {
        stubAPI([organizations[0]]);
        await renderForm();

        await waitFor(() => expect((screen.getByLabelText(/Organization/) as HTMLSelectElement).value).toBe('org-1'));
    });

    it('offers only active teams', async () => {
        await renderForm();

        expect(screen.getByRole('option', { name: 'team-1' })).toBeTruthy();
        expect(screen.queryByRole('option', { name: 'team-2' })).toBeNull();
    });

    it('shows messages for missing fields, then clears them as they are edited', async () => {
        await renderForm();
        submit();

        expect(await screen.findByText('Please choose an organization.')).toBeTruthy();
        expect(screen.getByText('Please enter a subject.')).toBeTruthy();
        expect(screen.getByText('Please write a message.')).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalledWith(expect.objectContaining({ method: 'post' }));

        choose('Organization', 'org-1');
        fill();

        await waitFor(() => expect(screen.queryByText('Please enter a subject.')).toBeNull());
    });

    it('clears a select when its select-all value is chosen', async () => {
        await renderForm();
        choose('Organization', 'org-1');
        choose('Organization', 'every');

        expect((screen.getByLabelText(/Organization/) as HTMLSelectElement).value).toBe('');
    });

    it('sends the ticket with its files and goes to the list', async () => {
        await renderForm();
        choose('Organization', 'org-2');
        choose('Type', 'bug');
        choose('Priority', 'urgent');
        choose('Team', 'team-1');
        fill();
        attach([new File(['x'], 'a.txt', { type: 'text/plain' })]);
        submit();

        await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/ticket/ticket-9'));

        const request = mockAxios.mock.calls.find(([config]) => config.method === 'post')[0];
        const sent = request.data as FormData;

        expect(sent.get('organizationID')).toBe('org-2');
        expect(sent.get('subject')).toBe('Printer');
        expect(sent.get('body')).toBe('It stopped.');
        expect(sent.get('type')).toBe('bug');
        expect(sent.get('priority')).toBe('urgent');
        expect(sent.get('teamID')).toBe('team-1');
        expect(sent.getAll('files')).toHaveLength(1);
    });

    it('leaves the team out when none is chosen', async () => {
        await renderForm();
        choose('Organization', 'org-1');
        fill();
        submit();

        await waitFor(() => expect(mockPush).toHaveBeenCalled());

        const sent = mockAxios.mock.calls.find(([config]) => config.method === 'post')[0].data as FormData;

        expect(sent.has('teamID')).toBe(false);
    });

    it('shows the API error and stays on the form', async () => {
        stubAPI(organizations, () => Promise.reject({ response: { data: { message: 'Nope' } } }));
        await renderForm();
        choose('Organization', 'org-1');
        fill();
        submit();

        expect(await screen.findByRole('alert')).toBeTruthy();
        expect(mockPush).not.toHaveBeenCalled();
    });

    it('keeps going when the lists fail to load', async () => {
        mockAxios.mockRejectedValue(new Error('down'));
        render(<TicketCreateForm />);

        await waitFor(() => expect(console.log).toHaveBeenCalled());
        expect(screen.getByLabelText(/Subject/)).toBeTruthy();
    });

    describe('as staff', () => {
        it('asks who the ticket is for, with the organization members and the staff member', async () => {
            await renderForm(staff);
            choose('Organization', 'org-1');

            await waitFor(() => expect(screen.getByRole('option', { name: 'member-1' })).toBeTruthy());
            expect(screen.getAllByRole('option', { name: 'staff-1' })).toHaveLength(2);
        });

        it('requires a requester', async () => {
            await renderForm(staff);
            choose('Organization', 'org-1');
            fill();
            submit();

            expect(await screen.findByText('Please choose who the ticket is for.')).toBeTruthy();
            expect(mockAxios).not.toHaveBeenCalledWith(expect.objectContaining({ method: 'post' }));
        });

        it('offers only Assign to me without a team, and the team members with one', async () => {
            await renderForm(staff);

            expect(screen.getAllByRole('option', { name: 'staff-1' }).length).toBeGreaterThan(0);

            choose('Team', 'team-1');

            await waitFor(() => expect(screen.getAllByRole('option', { name: 'member-1' }).length).toBeGreaterThan(0));
        });

        it('clears the assignee and requester when their lists change', async () => {
            await renderForm(staff);
            choose('Organization', 'org-1');
            await waitFor(() => expect(screen.getAllByRole('option', { name: 'member-1' }).length).toBe(1));
            choose('Requester', 'member-1');
            choose('Assignee', 'staff-1');
            choose('Team', 'team-1');

            expect((screen.getByLabelText(/Assignee/) as HTMLSelectElement).value).toBe('');

            choose('Organization', 'every');

            expect((screen.getByLabelText(/Requester/) as HTMLSelectElement).value).toBe('');
        });

        it('clears the team members when the team is cleared', async () => {
            await renderForm(staff);
            choose('Team', 'team-1');
            choose('Team', 'every');

            expect((screen.getByLabelText(/Assignee/) as HTMLSelectElement).value).toBe('');
        });

        it('sends the requester, assignee and ticket tags', async () => {
            await renderForm(staff);
            choose('Organization', 'org-1');
            await waitFor(() => expect(screen.getAllByRole('option', { name: 'member-1' }).length).toBe(1));
            choose('Requester', 'member-1');
            choose('Assignee', 'staff-1');
            fill();

            const ticketTagSelect = screen.getByLabelText(/Ticket Tags/) as HTMLSelectElement;

            await waitFor(() => expect(screen.getByRole('option', { name: 'ticket-tag-2' })).toBeTruthy());
            pickTicketTags(ticketTagSelect, ['ticket-tag-1']);
            pickTicketTags(ticketTagSelect, ['ticket-tag-1', 'ticket-tag-2']);
            submit();

            await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/ticket/ticket-9'));

            const sent = mockAxios.mock.calls.find(([config]) => config.method === 'post')[0].data as FormData;

            expect(sent.get('requesterID')).toBe('member-1');
            expect(sent.get('assignedAccountID')).toBe('staff-1');
            expect(sent.getAll('ticketTagIDList')).toEqual(['ticket-tag-1', 'ticket-tag-2']);
        });

        it('treats a select-all ticket tag choice as none', async () => {
            await renderForm(staff);
            await waitFor(() => expect(screen.getByRole('option', { name: 'ticket-tag-1' })).toBeTruthy());

            const ticketTagSelect = screen.getByLabelText(/Ticket Tags/) as HTMLSelectElement;

            pickTicketTags(ticketTagSelect, ['ticket-tag-1']);
            pickTicketTags(ticketTagSelect, ['every']);

            expect(Array.from(ticketTagSelect.selectedOptions).map((option) => option.value)).toEqual([]);
        });
    });

    it('does not show staff fields to a customer', async () => {
        await renderForm();

        expect(screen.queryByLabelText(/Requester/)).toBeNull();
        expect(screen.queryByLabelText(/Ticket Tags/)).toBeNull();
    });
});
