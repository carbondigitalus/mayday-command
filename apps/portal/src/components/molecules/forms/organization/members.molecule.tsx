// NPM Modules
import { Alert, Button, Form, Input, Select, SelectItem } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import { accountRoleDetails, organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import InvitationDTO from '@mayday-command/utils/dtos/Invitation.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import {
    OrganizationMembers,
    organizationMembersSchema
} from '@mayday-command/utils/schema/OrganizationMembers.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';

// Custom Modules
import MemberRoleButton from './member-role.molecule';
import AccountContext from 'utils/context/account.context';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

/** The organization whose members are managed. */
interface PageProps {
    /** Shows the lists without the invite form or the promote, demote, remove and cancel buttons. */
    isReadOnly?: boolean;
    organizationID: string;
}

/** The member and invitation lists, and each request's loading and error state. */
interface PageState {
    cancelingID: string | null;
    errorMessage: string;
    fieldErrors: Record<string, string>;
    invitationErrorMessage: string;
    invitationList: InvitationDTO[];
    isError: boolean;
    isInvitationError: boolean;
    isInviting: boolean;
    isLoading: boolean;
    isLoadingInvitations: boolean;
    /** Each member, with the role they hold in this organization. */
    memberList: AccountDTO[];
    removingID: string | null;
}

/** Lists `organizationID`'s members, lets an organization admin promote, demote or remove one, invite someone as an
 * organization admin or member, and cancel the resulting pending invitations. Reads the signed-in account from context,
 * so demoting yourself reloads the page to recheck access. */
export default class OrganizationMembersForm extends React.Component<PageProps, PageState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: PageProps) {
        super(props);

        this.state = {
            cancelingID: null,
            errorMessage: '',
            fieldErrors: {},
            invitationErrorMessage: '',
            invitationList: [],
            isError: false,
            isInvitationError: false,
            isInviting: false,
            isLoading: true,
            isLoadingInvitations: true,
            memberList: [],
            removingID: null
        };

        this.handleCancelInvitationClick = this.handleCancelInvitationClick.bind(this);
        this.handleRemoveClick = this.handleRemoveClick.bind(this);
    }

    componentDidMount(): void {
        this.onLoadMemberList();
        this.onLoadPendingInvitationList();
    }

    /** Cancels the pending invitation with `invitationID`, and drops it from the list. */
    private async handleCancelInvitationClick(invitationID: string) {
        this.setState({ cancelingID: invitationID });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/${invitationID}/revoke`,
            withCredentials: true
        })
            .then(() => {
                this.setState((prevState) => ({
                    cancelingID: null,
                    invitationList: prevState.invitationList.filter((invitation) => invitation.id !== invitationID)
                }));
            })
            .catch((error) => {
                this.setState({
                    cancelingID: null,
                    invitationErrorMessage: error.response?.data?.message ?? 'Unable to cancel that invitation.',
                    isInvitationError: true
                });
                console.log('Error Received:\n', error);
            });
    }

    /** Invites `data.invitedEmail` to the organization with `data.role`, then reloads the pending invitations. */
    private async handleInviteSubmit(data: OrganizationMembers) {
        this.setState({ isInvitationError: false, isInviting: true });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/organization/${this.props.organizationID}`,
            data,
            withCredentials: true
        })
            .then(() => {
                this.setState({ isInviting: false });
                this.onLoadPendingInvitationList();
            })
            .catch((error) => {
                this.setState({
                    invitationErrorMessage: error.response?.data?.message ?? 'Unable to send that invitation.',
                    isInvitationError: true,
                    isInviting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    /** Shows a member's new role. Your own change reloads the page, since it changes what you may see. */
    private handleRoleChange(accountID: string, role: AccountRole) {
        if (this.context?.id === accountID) {
            Router.reload();
            return;
        }

        this.setState((prevState) => ({
            isError: false,
            memberList: prevState.memberList.map((member) => (member.id === accountID ? { ...member, role } : member))
        }));
    }

    /** Removes the member with `accountID` from the organization, and drops them from the list. The API refuses to
     * remove the organization's last admin. */
    private async handleRemoveClick(accountID: string) {
        this.setState({ removingID: accountID });

        return await axios({
            method: 'delete',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization/${this.props.organizationID}/member/${accountID}`,
            withCredentials: true
        })
            .then(() => {
                this.setState((prevState) => ({
                    memberList: prevState.memberList.filter((member) => member.id !== accountID),
                    removingID: null
                }));
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'Unable to remove that member.',
                    isError: true,
                    removingID: null
                });
                console.log('Error Received:\n', error);
            });
    }

    /** Loads the organization's members, with their roles. */
    private async onLoadMemberList() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization/${this.props.organizationID}/member`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({
                    isLoading: false,
                    memberList: res.data.data
                });
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'Unable to load members.',
                    isError: true,
                    isLoading: false
                });
                console.log('Error Received:\n', error);
            });
    }

    /** Loads the organization's pending invitations. */
    private async onLoadPendingInvitationList() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/organization/${this.props.organizationID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({
                    invitationList: res.data.data,
                    isLoadingInvitations: false
                });
            })
            .catch((error) => {
                this.setState({
                    invitationErrorMessage: error.response?.data?.message ?? 'Unable to load pending invitations.',
                    isInvitationError: true,
                    isLoadingInvitations: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        return (
            <div className='lg:w-4/5 w-full'>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.errorMessage}
                        role='alert'
                        aria-live='assertive'
                        className='mb-4'
                    />
                )}

                {!this.props.isReadOnly && (
                    <>
                        <h3 className='font-bold mb-3 text-greenDarkest text-lg'>Invite Member</h3>

                        {this.state.isInvitationError && (
                            <Alert
                                color='danger'
                                variant='faded'
                                title='Error Received'
                                description={this.state.invitationErrorMessage}
                                role='alert'
                                aria-live='assertive'
                                className='mb-4'
                            />
                        )}

                        <Form
                            className='flex gap-4 items-end mb-8'
                            onSubmit={(event) => {
                                event.preventDefault();
                                const form = event.currentTarget;
                                const rawFormData = new FormData(form);
                                const result = organizationMembersSchema.safeParse({
                                    invitedEmail: String(rawFormData.get('invitedEmail') ?? ''),
                                    role: String(rawFormData.get('role') ?? '')
                                });

                                if (!result.success) {
                                    this.setState({ fieldErrors: flattenZodError(result.error) }, () =>
                                        focusFirstInvalidField(form)
                                    );
                                    return;
                                }

                                this.setState({ fieldErrors: {} });
                                this.handleInviteSubmit(result.data);
                            }}
                        >
                            <Input
                                isRequired
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                {...fieldErrorProps(this.state.fieldErrors, 'invitedEmail')}
                                label='Email'
                                labelPlacement='outside'
                                name='invitedEmail'
                                placeholder='Enter their email'
                                type='email'
                            />
                            <Select
                                isRequired
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md'
                                }}
                                {...fieldErrorProps(this.state.fieldErrors, 'role')}
                                label='Role'
                                labelPlacement='outside'
                                name='role'
                                popoverProps={{ dialogProps: { 'aria-label': 'Role' } }}
                                placeholder='Select a role'
                            >
                                {organizationRoles.map((role) => (
                                    <SelectItem key={role}>{accountRoleDetails[role].label}</SelectItem>
                                ))}
                            </Select>
                            <Button
                                className='bg-greenDarkest font-bold p-6 text-sandLight text-lg uppercase'
                                isLoading={this.state.isInviting}
                                type='submit'
                            >
                                Send Invite
                            </Button>
                        </Form>
                    </>
                )}

                <h3 className='font-bold mb-3 text-greenDarkest text-lg'>Members</h3>

                {this.state.isLoading && <p>Loading members...</p>}

                {!this.state.isLoading && this.state.memberList.length === 0 && <p>No members yet.</p>}

                {!this.state.isLoading && this.state.memberList.length > 0 && (
                    <div className='flex flex-col gap-4 mb-8'>
                        {this.state.memberList.map((member) => (
                            <div
                                key={member.id}
                                className='bg-gray-50 border border-gray-200 rounded-lg flex gap-4 items-center justify-between p-4'
                            >
                                <div className='min-w-0 wrap-break-word'>
                                    <p className='font-bold text-greenDarkest'>
                                        {member.firstName} {member.lastName}
                                    </p>
                                    <p className='text-gray-600 text-sm'>{member.email}</p>
                                    <p className='text-gray-600 text-sm'>
                                        {member.role ? accountRoleDetails[member.role].label : ''}
                                    </p>
                                </div>
                                {!this.props.isReadOnly && (
                                    <div className='flex gap-2 shrink-0'>
                                        {member.role && (
                                            <MemberRoleButton
                                                accountID={member.id}
                                                onError={(errorMessage) =>
                                                    this.setState({ errorMessage, isError: true })
                                                }
                                                onRoleChange={(role) => this.handleRoleChange(member.id, role)}
                                                organizationID={this.props.organizationID}
                                                role={member.role}
                                            />
                                        )}
                                        <Button
                                            className='bg-red-600 hover:bg-red-700 font-bold shrink-0 text-white uppercase'
                                            isLoading={this.state.removingID === member.id}
                                            onPress={() => this.handleRemoveClick(member.id)}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <h3 className='font-bold mb-3 text-greenDarkest text-lg'>Pending Invitations</h3>

                {this.state.isLoadingInvitations && <p>Loading pending invitations...</p>}

                {!this.state.isLoadingInvitations && this.state.invitationList.length === 0 && (
                    <p>No pending invitations.</p>
                )}

                {!this.state.isLoadingInvitations && this.state.invitationList.length > 0 && (
                    <div className='flex flex-col gap-4'>
                        {this.state.invitationList.map((invitation) => (
                            <div
                                key={invitation.id}
                                className='bg-gray-50 border border-gray-200 rounded-lg flex gap-4 items-center justify-between p-4'
                            >
                                <div className='min-w-0 wrap-break-word'>
                                    <p className='font-bold text-greenDarkest'>{invitation.invitedEmail}</p>
                                    <p className='text-gray-600 text-sm'>
                                        {invitation.role ? accountRoleDetails[invitation.role].label : ''}
                                    </p>
                                </div>
                                {!this.props.isReadOnly && (
                                    <Button
                                        className='bg-red-600 hover:bg-red-700 font-bold shrink-0 text-white uppercase'
                                        isLoading={this.state.cancelingID === invitation.id}
                                        onPress={() => this.handleCancelInvitationClick(invitation.id)}
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }
}
