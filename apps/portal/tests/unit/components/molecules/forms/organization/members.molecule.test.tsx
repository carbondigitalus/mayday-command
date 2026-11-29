// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import OrganizationMembersForm from '@/components/molecules/forms/organization/members.molecule';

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
            <input id={name} name={name} type={type} placeholder={placeholder} />
        </div>
    ),
    Select: ({ label, name, children }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <select id={name} name={name} defaultValue=''>
                <option value='' />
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

const accessList = [
    {
        id: 'access-1',
        account: {
            firstName: 'Jane',
            lastName: 'Doe',
            email: 'jane@mayday-command.com'
        },
        role: { label: 'Organization Editor' }
    },
    {
        id: 'access-2',
        account: {
            firstName: 'John',
            lastName: 'Smith',
            email: 'john@mayday-command.com'
        },
        role: { label: 'Organization Admin' }
    }
];

const invitationList = [
    {
        id: 'invite-1',
        invitedEmail: 'pending1@mayday-command.com',
        role: { label: 'Organization Editor' }
    },
    {
        id: 'invite-2',
        invitedEmail: 'pending2@mayday-command.com',
        role: { label: 'Organization Admin' }
    }
];

const roleModules = [
    {
        key: 'organization',
        roleList: [
            { id: 'role-admin', label: 'Organization Admin' },
            { id: 'role-editor', label: 'Organization Editor' }
        ]
    },
    {
        key: 'blog',
        roleList: [{ id: 'role-blog', label: 'Blog Contributor' }]
    }
];

/** Routes the three concurrent GETs fired on mount by URL, since they all
 * share the same mocked axios function and settle in no guaranteed order. */
function mockDefaultResponses() {
    mockedAxios.mockImplementation((config: any) => {
        if (config.method === 'get' && config.url.includes('/access/organization/')) {
            return Promise.resolve({ data: { data: accessList } });
        }
        if (config.method === 'get' && config.url.includes('/invitation/organization/')) {
            return Promise.resolve({ data: { data: invitationList } });
        }
        if (config.method === 'get' && config.url.includes('/role/module')) {
            return Promise.resolve({ data: { data: roleModules } });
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

        it('fetches members, pending invitations, and role options for the given organization', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/organization/org-1`,
                withCredentials: true
            });
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/organization/org-1`,
                withCredentials: true
            });
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/role/module`,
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
                if (config.method === 'get' && config.url.includes('/access/organization/')) {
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
                if (config.method === 'get' && config.url.includes('/access/organization/')) {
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
                if (config.method === 'get' && config.url.includes('/access/organization/')) {
                    return Promise.reject(new Error('Network Error'));
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByText('Unable to load members.')).toBeTruthy();
        });

        it('populates the role select with the organization module roles only', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(screen.getByRole('option', { name: 'Organization Admin' })).toBeTruthy();
            expect(screen.getByRole('option', { name: 'Organization Editor' })).toBeTruthy();
            expect(screen.queryByText('Blog Contributor')).toBeNull();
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

        it('logs an error without throwing when the role options fetch fails', async () => {
            const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/role/module')) {
                    return Promise.reject(new Error('Network Error'));
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            expect(consoleLogSpy).toHaveBeenCalledWith('Error Received:\n', expect.any(Error));

            consoleLogSpy.mockRestore();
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
                target: { value: 'role-editor' }
            });

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'invite-form' }));
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/organization/org-1`,
                data: {
                    invitedEmail: 'new-invite@mayday-command.com',
                    roleID: 'role-editor'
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
                target: { value: 'role-editor' }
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
                target: { value: 'role-editor' }
            });

            mockedAxios.mockImplementationOnce(() => Promise.reject(new Error('Network Error')));

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'invite-form' }));
            });

            expect(screen.getByText('Unable to send that invitation.')).toBeTruthy();
        });
    });

    describe('handleRevokeClick', () => {
        it('removes the member row on a successful revoke', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ statusText: 'OK' }));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Revoke' })[0]);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'delete',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/access-1`,
                withCredentials: true
            });
            expect(screen.queryByText('Jane Doe')).toBeNull();
            expect(screen.getByText('John Smith')).toBeTruthy();
        });

        it('shows an error message when the revoke fails', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() =>
                Promise.reject({
                    response: { data: { message: 'Cannot revoke.' } }
                })
            );

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Revoke' })[0]);
            });

            expect(screen.getByText('Cannot revoke.')).toBeTruthy();
            expect(screen.getByText('Jane Doe')).toBeTruthy();
        });

        it('shows a default error message when the revoke failure carries no response', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(<OrganizationMembersForm organizationID='org-1' />);
            });

            mockedAxios.mockImplementationOnce(() => Promise.reject(new Error('Network Error')));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Revoke' })[0]);
            });

            expect(screen.getByText('Unable to revoke that member.')).toBeTruthy();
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
});
