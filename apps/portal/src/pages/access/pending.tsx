// NPM Modules
import { Alert, Button } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import { PortalTemplate } from 'components/templates';
import AccessDTO from '@mayday-command/utils/dtos/Access.dto';

interface PageState {
    accessList: AccessDTO[];
    approvingID: string | null;
    errorMessage: string;
    isError: boolean;
    isLoading: boolean;
    rejectingID: string | null;
}

/** platform:admin-only queue of self-requests awaiting approval. */
export default class AccessPendingQueuePage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            accessList: [],
            approvingID: null,
            errorMessage: '',
            isError: false,
            isLoading: true,
            rejectingID: null
        };

        this.handleApproveClick = this.handleApproveClick.bind(this);
        this.handleRejectClick = this.handleRejectClick.bind(this);
    }

    componentDidMount(): void {
        this.onLoadPendingList();
    }

    private async onLoadPendingList() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/pending`,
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
                    errorMessage: error.response?.data?.message ?? 'Unable to load pending requests.',
                    isLoading: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private async handleApproveClick(accessID: string) {
        this.setState({ approvingID: accessID });

        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/${accessID}/approve`,
            withCredentials: true
        })
            .then(() => {
                this.setState((prevState) => ({
                    accessList: prevState.accessList.filter((access) => access.id !== accessID),
                    approvingID: null
                }));
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to approve that request.',
                    approvingID: null
                });
                console.log('Error Received:\n', error);
            });
    }

    private async handleRejectClick(accessID: string) {
        this.setState({ rejectingID: accessID });

        return await axios({
            method: 'delete',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/${accessID}`,
            withCredentials: true
        })
            .then(() => {
                this.setState((prevState) => ({
                    accessList: prevState.accessList.filter((access) => access.id !== accessID),
                    rejectingID: null
                }));
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to reject that request.',
                    rejectingID: null
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        return (
            <PortalTemplate pageTitle='Approval Queue'>
                <div className='mx-20 my-10'>
                    <h1 className='font-bold mb-6 text-3xl text-greenDarkest'>Approval Queue</h1>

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

                    {this.state.isLoading && <p>Loading pending requests...</p>}

                    {!this.state.isLoading && this.state.accessList.length === 0 && <p>No pending requests.</p>}

                    {!this.state.isLoading && this.state.accessList.length > 0 && (
                        <div className='flex flex-col gap-4'>
                            {this.state.accessList.map((access) => (
                                <div
                                    key={access.id}
                                    className='bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between p-4'
                                >
                                    <div>
                                        <p className='font-bold text-greenDarkest'>
                                            {access.account?.firstName} {access.account?.lastName}
                                        </p>
                                        <p className='text-gray-600 text-sm'>{access.account?.email}</p>
                                        <p className='text-gray-600 text-sm'>{access.role?.label}</p>
                                    </div>
                                    <div className='flex gap-4'>
                                        <Button
                                            className='bg-greenDarkest font-bold text-sandLight uppercase'
                                            isLoading={this.state.approvingID === access.id}
                                            onPress={() => this.handleApproveClick(access.id)}
                                        >
                                            Approve
                                        </Button>
                                        <Button
                                            className='bg-red-600 hover:bg-red-700 font-bold text-white uppercase'
                                            isLoading={this.state.rejectingID === access.id}
                                            onPress={() => this.handleRejectClick(access.id)}
                                        >
                                            Reject
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </PortalTemplate>
        );
    }
}
