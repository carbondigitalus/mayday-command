// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import OrganizationMembersForm from '@/components/molecules/forms/organization/members.molecule';
import AccountContext from '@/utils/context/account.context';

jest.mock('next/router', () => ({
    __esModule: true,
    default: { reload: jest.fn() }
}));

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, isDisabled, isLoading, type, ...props }: any) => (
        <button type={type ?? 'button'} onClick={onPress} disabled={isDisabled} {...props}>
            {isLoading ? 'Loading...' : children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='invite-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input aria-label={label} id={name} name={name} type={type} placeholder={placeholder} />
        </div>
    ),
    Select: ({ label, name, children }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <select id={name} name={name} defaultValue=''>
                <option aria-label='No selection' value='' />
                {React.Children.map(children, (child: any) => (
                    <option key={child.key} value={child.key}>
                        {child.props.children}
                    </option>
                ))}
            </select>
        </div>
    ),
    SelectItem: ({ children }: any) => <>{children}</>
}));

const memberList = [
    {
        id: 'acc-1',
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@mayday-command.com',
        role: 'organization:member'
    },
    {
        id: 'acc-2',
        firstName: 'John',
        lastName: 'Smith',
        email: 'john@mayday-command.com',
        role: 'organization:admin'
    }
];

const invitationList = [
    {
        id: 'invite-1',
        invitedEmail: 'pending1@mayday-command.com',
        role: 'organization:member'
    },
    {
        id: 'invite-2',
        invitedEmail: 'pending2@mayday-command.com',
        role: 'organization:admin'
    }
];

/** Routes the two concurrent GETs fired on mount by URL, since they share the same mocked axios function and settle
 * in no guaranteed order. */
function mockDefaultResponses() {
    mockedAxios.mockImplementation((config: any) => {
        if (config.method === 'get' && config.url.endsWith('/member')) {
            return Promise.resolve({ data: { data: memberList } });
        }
        if (config.method === 'get' && config.url.includes('/invitation/organization/')) {
            return Promise.resolve({ data: { data: invitationList } });
        }
        return Promise.resolve({ data: {} });
    });
}

describe('OrganizationMembersForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('shows a loading message while the member list is being fetched', () => {
            mockedAxios.mockReturnValue(new Promise(() => undefined));

            render(<OrganizationMembersForm organizationID='org-1' />);

            expect(screen.getByText('Loading members...')).toBeTruthy();
        });

        it('fetches members and pending invitations for the given organization', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization/org-1/member`,
                withCredentials: true
            });
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/organization/org-1`,
                withCredentials: true
            });
        });

        it('renders a row for each member', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('Jane Doe')).toBeTruthy();
            expect(screen.getByText('jane@mayday-command.com')).toBeTruthy();
            expect(screen.getByText('John Smith')).toBeTruthy();
        });

        it('shows an empty state when there are no members', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.endsWith('/member')) {
                    return Promise.resolve({ data: { data: [] } });
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('No members yet.')).toBeTruthy();
        });

        it('shows an error message when the member fetch fails', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.endsWith('/member')) {
                    return Promise.reject({
                        response: { data: { message: 'Forbidden.' } }
                    });
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('Forbidden.')).toBeTruthy();
        });

        it('shows a default error message when the member fetch failure carries no response', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.endsWith('/member')) {
                    return Promise.reject(new Error('Network Error'));
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('Unable to load members.')).toBeTruthy();
        });

        it('offers only the organization roles, by name', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByRole('option', { name: 'Organization Admin' })).toBeTruthy();
            expect(screen.getByRole('option', { name: 'Organization Member' })).toBeTruthy();
            expect(screen.queryByRole('option', { name: 'Platform Admin' })).toBeNull();
        });

        it("shows each member's and invitation's role by name, never the raw value", async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.queryByText('organization:member')).toBeNull();
            expect(screen.getAllByText('Organization Member').length).toBeGreaterThan(1);
        });

        it('renders a row for each pending invitation', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('pending1@mayday-command.com')).toBeTruthy();
            expect(screen.getByText('pending2@mayday-command.com')).toBeTruthy();
        });

        it('shows an empty state when there are no pending invitations', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/invitation/organization/')) {
                    return Promise.resolve({ data: { data: [] } });
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('No pending invitations.')).toBeTruthy();
        });

        it('shows an error message when the pending invitation fetch fails', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/invitation/organization/')) {
                    return Promise.reject({
                        response: { data: { message: 'Cannot view invites.' } }
                    });
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('Cannot view invites.')).toBeTruthy();
        });

        it('shows a default error message when the pending invitation fetch failure carries no response', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/invitation/organization/')) {
                    return Promise.reject(new Error('Network Error'));
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('Unable to load pending invitations.')).toBeTruthy();
        });
    });

    describe('handleInviteSubmit', () => {
        it('submits the invite and refetches pending invitations on success', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            fireEvent.change(screen.getByLabelText('Email'), {
                target: { value: 'new-invite@mayday-command.com' }
            });
            fireEvent.change(screen.getByLabelText('Role'), {
                target: { value: 'organization:member' }
            });

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'invite-form' }));
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/organization/org-1`,
                data: {
                    invitedEmail: 'new-invite@mayday-command.com',
                    role: 'organization:member'
                },
                withCredentials: true
            });
            // The success handler refetches the pending invitation list.
            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'get',
                    url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/organization/org-1`
                })
            );
        });

        it('shows an error message when the invite fails', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            fireEvent.change(screen.getByLabelText('Email'), {
                target: { value: 'new-invite@mayday-command.com' }
            });
            fireEvent.change(screen.getByLabelText('Role'), {
                target: { value: 'organization:member' }
            });

            mockedAxios.mockImplementationOnce(() =>
                Promise.reject({
                    response: { data: { message: 'Email already invited.' } }
                })
            );

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'invite-form' }));
            });

            expect(screen.getByText('Email already invited.')).toBeTruthy();
        });

        it('shows a default error message when the invite failure carries no response', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            fireEvent.change(screen.getByLabelText('Email'), {
                target: { value: 'new-invite@mayday-command.com' }
            });
            fireEvent.change(screen.getByLabelText('Role'), {
                target: { value: 'organization:member' }
            });

            mockedAxios.mockImplementationOnce(() => Promise.reject(new Error('Network Error')));

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'invite-form' }));
            });

            expect(screen.getByText('Unable to send that invitation.')).toBeTruthy();
        });
    });

    describe('handleRemoveClick', () => {
        it('removes the member row on a successful removal', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ statusText: 'OK' }));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'delete',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization/org-1/member/acc-1`,
                withCredentials: true
            });
            expect(screen.queryByText('Jane Doe')).toBeNull();
            expect(screen.getByText('John Smith')).toBeTruthy();
        });

        it('shows an error message when the removal fails', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() =>
                Promise.reject({
                    response: { data: { message: 'Cannot remove the last admin.' } }
                })
            );

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
            });

            expect(screen.getByText('Cannot remove the last admin.')).toBeTruthy();
            expect(screen.getByText('Jane Doe')).toBeTruthy();
        });

        it('shows a default error message when the removal failure carries no response', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() => Promise.reject(new Error('Network Error')));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
            });

            expect(screen.getByText('Unable to remove that member.')).toBeTruthy();
        });
    });

    describe('handleCancelInvitationClick', () => {
        it('removes the invitation row on a successful cancel', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ statusText: 'OK' }));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/invite-1/revoke`,
                withCredentials: true
            });
            expect(screen.queryByText('pending1@mayday-command.com')).toBeNull();
            expect(screen.getByText('pending2@mayday-command.com')).toBeTruthy();
        });

        it('shows an error message when the cancel fails', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() =>
                Promise.reject({
                    response: { data: { message: 'Cannot cancel.' } }
                })
            );

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
            });

            expect(screen.getByText('Cannot cancel.')).toBeTruthy();
            expect(screen.getByText('pending1@mayday-command.com')).toBeTruthy();
        });

        it('shows a default error message when the cancel failure carries no response', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() => Promise.reject(new Error('Network Error')));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
            });

            expect(screen.getByText('Unable to cancel that invitation.')).toBeTruthy();
        });
    });

    describe('changing a role', () => {
        async function renderForm(signedInID = 'acc-9') {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={{ email: '', id: signedInID, isActive: true, password: '' }}>
                        <OrganizationMembersForm organizationID='org-1' />
                    </AccountContext.Provider>
                );
            });
        }

        async function click(name: string) {
            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name }));
            });
        }

        it.each([
            ['Make Admin', 'acc-1', 'organization:admin'],
            ['Make Member', 'acc-2', 'organization:member']
        ])('%s saves the new role and shows it', async (button, accountID, role) => {
            await renderForm();

            await click(button);

            expect(mockedAxios).toHaveBeenLastCalledWith({
                data: { role },
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization/org-1/member/${accountID}`,
                withCredentials: true
            });
            expect(screen.queryByRole('button', { name: button })).toBeNull();
            expect(Router.reload).not.toHaveBeenCalled();
        });

        it('reloads the page when you change your own role', async () => {
            await renderForm('acc-2');

            await click('Make Member');

            expect(Router.reload).toHaveBeenCalled();
        });

        it("shows the API's refusal and keeps the role", async () => {
            const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
            await renderForm();
            mockedAxios.mockRejectedValueOnce({
                response: { data: { message: 'The organization must keep at least one admin.' } }
            });

            await click('Make Member');

            expect(screen.getByText('The organization must keep at least one admin.')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Make Member' })).toBeTruthy();
            log.mockRestore();
        });
    });

    describe('read only', () => {
        it('lists members and invitations with nothing to change them', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm isReadOnly organizationID='org-1' />);
            });

            expect(screen.getByText('jane@mayday-command.com')).toBeTruthy();
            expect(screen.getByText('pending1@mayday-command.com')).toBeTruthy();
            expect(screen.queryByRole('form', { name: 'invite-form' })).toBeNull();
            expect(screen.queryByRole('button')).toBeNull();
        });
    });
});
