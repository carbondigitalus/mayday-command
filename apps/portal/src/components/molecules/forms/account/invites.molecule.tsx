// NPM Modules
import { Alert, Button } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountContext from 'utils/context/account.context';
import InvitationDTO from '@mayday-command/utils/dtos/Invitation.dto';
import { accountRoleDetails } from '@mayday-command/utils/constants/roles.constants';

interface PageState {
    errorMessage: string;
    invitationList: InvitationDTO[];
    isError: boolean;
    isLoading: boolean;
    respondingInvitationID: string | null;
}

/** Lists the account's own Pending invitations (matched by email on the
 * backend) and lets it accept or decline each one in-app. */
export default class AccountInvitesForm extends React.Component<Record<string, never>, PageState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            errorMessage: '',
            invitationList: [],
            isError: false,
            isLoading: true,
            respondingInvitationID: null
        };

        this.handleAccept = this.handleAccept.bind(this);
        this.handleDecline = this.handleDecline.bind(this);
    }

    componentDidMount(): void {
        this.onLoadInvitationList();
    }

    private async onLoadInvitationList() {
        const accountID = this.context?.id;
        if (!accountID) {
            this.setState({ isLoading: false });
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/account/${accountID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({
                    invitationList: res.data.data,
                    isLoading: false
                });
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'Unable to load your invitations.',
                    isError: true,
                    isLoading: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private async handleAccept(invitationID: string) {
        this.setState({ respondingInvitationID: invitationID });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/${invitationID}/accept`,
            withCredentials: true
        })
            .then(() => {
                window.location.reload();
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'Unable to accept that invitation.',
                    isError: true,
                    respondingInvitationID: null
                });
                console.log('Error Received:\n', error);
            });
    }

    private async handleDecline(invitationID: string) {
        this.setState({ respondingInvitationID: invitationID });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/${invitationID}/decline`,
            withCredentials: true
        })
            .then(() => {
                this.setState({ respondingInvitationID: null });
                this.onLoadInvitationList();
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'Unable to decline that invitation.',
                    isError: true,
                    respondingInvitationID: null
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        return (
            <div>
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

                {this.state.isLoading && <p>Loading your invitations...</p>}

                {!this.state.isLoading && this.state.invitationList.length === 0 && (
                    <p>You have no pending invitations.</p>
                )}

                {!this.state.isLoading && this.state.invitationList.length > 0 && (
                    <div className='flex flex-col gap-4'>
                        {this.state.invitationList.map((invitation) => (
                            <div key={invitation.id} className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
                                <p className='font-bold text-greenDarkest'>
                                    {invitation.organization?.name ?? 'Platform-wide'}
                                </p>
                                <p className='text-gray-600 text-sm'>
                                    {invitation.role ? accountRoleDetails[invitation.role].label : ''}
                                    {invitation.invitedBy
                                        ? ` · Invited by ${invitation.invitedBy.firstName} ${invitation.invitedBy.lastName}`
                                        : ''}
                                </p>
                                {invitation.expiresAt && (
                                    <p className='text-gray-600 text-sm'>
                                        Expires {new Date(invitation.expiresAt).toLocaleDateString()}
                                    </p>
                                )}
                                <div className='flex gap-3 mt-3'>
                                    <Button
                                        className='bg-greenDarkest font-bold text-sandLight uppercase'
                                        isLoading={this.state.respondingInvitationID === invitation.id}
                                        onPress={() => this.handleAccept(invitation.id as string)}
                                    >
                                        Accept
                                    </Button>
                                    <Button
                                        className='font-bold uppercase'
                                        isLoading={this.state.respondingInvitationID === invitation.id}
                                        variant='bordered'
                                        onPress={() => this.handleDecline(invitation.id as string)}
                                    >
                                        Decline
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }
}
