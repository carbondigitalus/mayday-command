// NPM Modules
import { Alert, Button, Form, Input, Select, SelectItem } from '@heroui/react';
import { organizationMembersSchema } from '@mayday-command/utils/schema/OrganizationMembers.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccessDTO from '@mayday-command/utils/dtos/Access.dto';
import InvitationDTO from '@mayday-command/utils/dtos/Invitation.dto';
import ModuleDTO from '@mayday-command/utils/dtos/Module.dto';
import RoleDTO from '@mayday-command/utils/dtos/Role.dto';

interface PageProps {
    organizationID: string;
}

interface PageState {
    accessList: AccessDTO[];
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
    revokingID: string | null;
    roleOptions: RoleDTO[];
}

/** Lists every active Access grant on `organizationID`, lets an
 * organization:admin revoke one, invite someone to a role on this
 * organization, and manage the resulting pending invitations. */
export default class OrganizationMembersForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            accessList: [],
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
            revokingID: null,
            roleOptions: []
        };

        this.handleRevokeClick = this.handleRevokeClick.bind(this);
        this.handleCancelInvitationClick = this.handleCancelInvitationClick.bind(this);
    }

    componentDidMount(): void {
        this.onLoadMemberList();
        this.onLoadPendingInvitationList();
        this.onLoadRoleOptions();
    }

    private async onLoadMemberList() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/organization/${this.props.organizationID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({
                    accessList: res.data.data,
                    isLoading: false
                });
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to load members.',
                    isLoading: false
                });
                console.log('Error Received:\n', error);
            });
    }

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
                    isInvitationError: true,
                    invitationErrorMessage: error.response?.data?.message ?? 'Unable to load pending invitations.',
                    isLoadingInvitations: false
                });
                console.log('Error Received:\n', error);
            });
    }

    /** The role options for the invite form are the `organization` module's
     * roles (admin/editor/contributor) — the only ones relevant here. */
    private async onLoadRoleOptions() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/role/module`,
            withCredentials: true
        })
            .then((res) => {
                const modules: ModuleDTO[] = res.data.data;
                const organizationModule = modules.find((moduleItem) => moduleItem.key === 'organization');
                this.setState({
                    roleOptions: organizationModule?.roleList ?? []
                });
            })
            .catch((error) => {
                console.log('Error Received:\n', error);
            });
    }

    private async handleInviteSubmit(data: { invitedEmail: string; roleID: string }) {
        this.setState({ isInviting: true, isInvitationError: false });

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
                    isInvitationError: true,
                    invitationErrorMessage: error.response?.data?.message ?? 'Unable to send that invitation.',
                    isInviting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private async handleRevokeClick(accessID: string) {
        this.setState({ revokingID: accessID });

        return await axios({
            method: 'delete',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/${accessID}`,
            withCredentials: true
        })
            .then(() => {
                this.setState((prevState) => ({
                    accessList: prevState.accessList.filter((access) => access.id !== accessID),
                    revokingID: null
                }));
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to revoke that member.',
                    revokingID: null
                });
                console.log('Error Received:\n', error);
            });
    }

    private async handleCancelInvitationClick(invitationID: string) {
        this.setState({ cancelingID: invitationID });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/${invitationID}/revoke`,
            withCredentials: true
        })
            .then(() => {
                this.setState((prevState) => ({
                    invitationList: prevState.invitationList.filter((invitation) => invitation.id !== invitationID),
                    cancelingID: null
                }));
            })
            .catch((error) => {
                this.setState({
                    isInvitationError: true,
                    invitationErrorMessage: error.response?.data?.message ?? 'Unable to cancel that invitation.',
                    cancelingID: null
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        return (
            <div className='w-4/5'>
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
                        const rawFormData = new FormData(event.currentTarget);
                        const result = organizationMembersSchema.safeParse({
                            invitedEmail: String(rawFormData.get('invitedEmail') ?? ''),
                            roleID: String(rawFormData.get('roleID') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) });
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
                        errorMessage={this.state.fieldErrors.invitedEmail}
                        isInvalid={Boolean(this.state.fieldErrors.invitedEmail)}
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
                        errorMessage={this.state.fieldErrors.roleID}
                        isInvalid={Boolean(this.state.fieldErrors.roleID)}
                        label='Role'
                        labelPlacement='outside'
                        name='roleID'
                        placeholder='Select a role'
                    >
                        {this.state.roleOptions.map((role) => (
                            <SelectItem key={role.id}>{role.label}</SelectItem>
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

                <h3 className='font-bold mb-3 text-greenDarkest text-lg'>Members</h3>

                {this.state.isLoading && <p>Loading members...</p>}

                {!this.state.isLoading && this.state.accessList.length === 0 && <p>No members yet.</p>}

                {!this.state.isLoading && this.state.accessList.length > 0 && (
                    <div className='flex flex-col gap-4 mb-8'>
                        {this.state.accessList.map((access) => (
                            <div
                                key={access.id}
                                className='bg-gray-50 border border-gray-200 rounded-lg flex gap-4 items-center justify-between p-4'
                            >
                                <div className='min-w-0 wrap-break-word'>
                                    <p className='font-bold text-greenDarkest'>
                                        {access.account?.firstName} {access.account?.lastName}
                                    </p>
                                    <p className='text-gray-600 text-sm'>{access.account?.email}</p>
                                    <p className='text-gray-600 text-sm'>{access.role?.label}</p>
                                </div>
                                <Button
                                    className='bg-red-600 hover:bg-red-700 font-bold shrink-0 text-white uppercase'
                                    isLoading={this.state.revokingID === access.id}
                                    onPress={() => this.handleRevokeClick(access.id)}
                                >
                                    Revoke
                                </Button>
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
                                    <p className='text-gray-600 text-sm'>{invitation.role?.label}</p>
                                </div>
                                <Button
                                    className='bg-red-600 hover:bg-red-700 font-bold shrink-0 text-white uppercase'
                                    isLoading={this.state.cancelingID === invitation.id}
                                    onPress={() => this.handleCancelInvitationClick(invitation.id)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }
}
