// NPM Modules
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import TicketReplyForm from '@/components/molecules/forms/ticket/reply.molecule';
import AccountContext from '@/utils/context/account.context';

const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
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

const customer = {
    email: 'jane@example.com',
    id: 'account-1',
    isActive: true,
    password: '',
    role: AccountRole.OrganizationMember
};
const agent = { ...customer, role: AccountRole.PlatformAgent };

function renderForm(account = customer, onSent = jest.fn()) {
    render(
        <AccountContext.Provider value={account}>
            <TicketReplyForm onSent={onSent} ticketID='ticket-1' />
        </AccountContext.Provider>
    );

    return onSent;
}

function write(text: string) {
    fireEvent.change(screen.getByLabelText('Reply'), { target: { value: text } });
}

function submit() {
    fireEvent.submit(screen.getByRole('form', { name: 'Reply to ticket' }));
}

describe('TicketReplyForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockResolvedValue({});
    });

    it('refuses an empty reply, then clears the message as it is typed', async () => {
        renderForm();
        submit();

        expect(await screen.findByText('Please write a message.')).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();

        write('Hello');

        await waitFor(() => expect(screen.queryByText('Please write a message.')).toBeNull());
    });

    it('sends the reply with its files, empties the box and tells the parent', async () => {
        const onSent = renderForm();

        write('Hello');
        fireEvent.change(screen.getByLabelText(/Attachments/), {
            target: { files: [new File(['x'], 'a.txt', { type: 'text/plain' })] }
        });
        submit();

        await waitFor(() => expect(onSent).toHaveBeenCalled());

        const request = mockAxios.mock.calls[0][0];

        expect(request.url).toMatch(/\/ticket\/message\/ticket-1$/);
        expect((request.data as FormData).get('body')).toBe('Hello');
        expect((request.data as FormData).has('isInternal')).toBe(false);
        expect((request.data as FormData).getAll('files')).toHaveLength(1);
        expect((screen.getByLabelText('Reply') as HTMLTextAreaElement).value).toBe('');
        expect(screen.queryByText('a.txt')).toBeNull();
    });

    it('does not offer internal notes to a customer', () => {
        renderForm();

        expect(screen.queryByText(/Internal note/)).toBeNull();
    });

    it('lets staff send an internal note', async () => {
        const onSent = renderForm(agent);

        expect(screen.getByRole('button', { name: 'Send Reply' })).toBeTruthy();

        fireEvent.click(screen.getByRole('switch'));
        write('Check the fuse');

        expect(screen.getByRole('button', { name: 'Add Note' })).toBeTruthy();

        submit();

        await waitFor(() => expect(onSent).toHaveBeenCalled());
        expect((mockAxios.mock.calls[0][0].data as FormData).get('isInternal')).toBe('true');
    });

    it('shows the API error and keeps the text', async () => {
        mockAxios.mockRejectedValue({ response: { data: { message: 'Locked' } } });

        const onSent = renderForm();

        write('Hello');
        submit();

        expect(await screen.findByRole('alert')).toBeTruthy();
        expect(onSent).not.toHaveBeenCalled();
        expect((screen.getByLabelText('Reply') as HTMLTextAreaElement).value).toBe('Hello');
    });
});
