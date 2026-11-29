// NPM Modules
import { Alert, Button, Chip } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Custom Modules
import { PortalTemplate } from 'components/templates';
import { AccountVerificationForm } from 'components/molecules/forms';
import AccessDTO from '@mayday-command/utils/dtos/Access.dto';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccessStatus from '@mayday-command/utils/enums/AccessStatus.enum';
import VerificationType from '@mayday-command/utils/enums/VerificationType.enum';

interface PageProps {
    router: NextRouter;
}

interface PageState {
    account: AccountDTO | null;
    accessErrorMessage: string;
    accessList: AccessDTO[];
    errorMessage: string;
    isAccessError: boolean;
    isError: boolean;
    isTogglingActive: boolean;
    isLoadingAccess: boolean;
    isLoadingAccount: boolean;
}

/** platform:admin-only detail view of a single account — the operational
 * replacement for querying the database directly. */
class AdminAccountDetailPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            account: null,
            accessErrorMessage: '',
            accessList: [],
            errorMessage: '',
            isAccessError: false,
            isError: false,
            isTogglingActive: false,
            isLoadingAccess: true,
            isLoadingAccount: true
        };

        this.handleToggleActiveClick = this.handleToggleActiveClick.bind(this);
        this.handleVerificationUpdated = this.handleVerificationUpdated.bind(this);
    }

    componentDidMount(): void {
        this.onLoadAccount();
        this.onLoadAccessList();
    }

    /** This page has no `getStaticProps`/`getServerSideProps`, so on a hard
     * load Next pre-renders it with an empty `router.query` and only fills
     * in `id` after hydration — after `componentDidMount` has already run.
     * Client-side navigation has the id at mount and never reaches this. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            this.onLoadAccount();
            this.onLoadAccessList();
        }
    }

    private get accountID(): string {
        return String(this.props.router.query.id ?? '');
    }

    private async onLoadAccount() {
        if (!this.accountID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin/${this.accountID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ account: res.data.data, isLoadingAccount: false });
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to load this account.',
                    isLoadingAccount: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private async onLoadAccessList() {
        if (!this.accountID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/account/${this.accountID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ accessList: res.data.data, isLoadingAccess: false });
            })
            .catch((error) => {
                this.setState({
                    isAccessError: true,
                    accessErrorMessage: error.response?.data?.message ?? 'Unable to load roles for this account.',
                    isLoadingAccess: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private async handleToggleActiveClick() {
        const { account } = this.state;
        if (!account) {
            return;
        }

        this.setState({ isTogglingActive: true });

        const action = account.isActive ? 'deactivate' : 'activate';

        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin/${this.accountID}/${action}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ account: res.data.data, isTogglingActive: false });
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? `Unable to ${action} this account.`,
                    isTogglingActive: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private handleVerificationUpdated(account: AccountDTO) {
        this.setState({ account });
    }

    render() {
        const { account, accessList, isError, errorMessage, isAccessError, accessErrorMessage, isLoadingAccount } =
            this.state;

        return (
            <PortalTemplate pageTitle='User Administration'>
                <div className='mx-20 my-10'>
                    {isError && (
                        <Alert
                            color='danger'
                            variant='faded'
                            title='Error Received'
                            description={errorMessage}
                            role='alert'
                            aria-live='assertive'
                            className='mb-4'
                        />
                    )}

                    {isLoadingAccount && <p>Loading account...</p>}

                    {account && (
                        <>
                            <div className='flex items-center justify-between mb-6'>
                                <div>
                                    <h1 className='font-bold text-3xl text-greenDarkest'>
                                        {account.firstName} {account.lastName}
                                    </h1>
                                    <p className='text-gray-600'>{account.email}</p>
                                </div>
                                <Button
                                    className={
                                        account.isActive
                                            ? 'bg-red-600 hover:bg-red-700 font-bold text-white uppercase'
                                            : 'bg-greenDarkest font-bold text-sandLight uppercase'
                                    }
                                    isLoading={this.state.isTogglingActive}
                                    onPress={this.handleToggleActiveClick}
                                >
                                    {account.isActive ? 'Deactivate' : 'Reactivate'}
                                </Button>
                            </div>

                            <div className='flex flex-wrap gap-6 mb-8'>
                                <div>
                                    <p className='font-bold text-greenDarkest text-sm uppercase'>Account Type</p>
                                    <p>{account.accountType}</p>
                                </div>
                                <div>
                                    <p className='font-bold text-greenDarkest text-sm uppercase'>Account Status</p>
                                    <p>{account.accountStatus}</p>
                                </div>
                                <div>
                                    <p className='font-bold text-greenDarkest text-sm uppercase'>Active</p>
                                    <Chip color={account.isActive ? 'success' : 'danger'} variant='flat'>
                                        {account.isActive ? 'Active' : 'Deactivated'}
                                    </Chip>
                                </div>
                            </div>

                            <h3 className='font-bold mb-3 text-greenDarkest text-lg'>Verification</h3>

                            <div className='flex flex-col gap-4 mb-8'>
                                <AccountVerificationForm
                                    accountID={this.accountID}
                                    type={VerificationType.Veteran}
                                    record={account.verifications?.veteran}
                                    onUpdated={this.handleVerificationUpdated}
                                />
                                <AccountVerificationForm
                                    accountID={this.accountID}
                                    type={VerificationType.Dependent}
                                    record={account.verifications?.dependent}
                                    onUpdated={this.handleVerificationUpdated}
                                />
                            </div>

                            <h3 className='font-bold mb-3 text-greenDarkest text-lg'>
                                Roles &amp; Organization Access
                            </h3>

                            {isAccessError && (
                                <Alert
                                    color='danger'
                                    variant='faded'
                                    title='Error Received'
                                    description={accessErrorMessage}
                                    role='alert'
                                    aria-live='assertive'
                                    className='mb-4'
                                />
                            )}

                            {this.state.isLoadingAccess && <p>Loading roles...</p>}

                            {!this.state.isLoadingAccess && accessList.length === 0 && (
                                <p>This account has no additional roles.</p>
                            )}

                            {!this.state.isLoadingAccess && accessList.length > 0 && (
                                <div className='flex flex-col gap-4'>
                                    {accessList.map((access) => (
                                        <div
                                            key={access.id}
                                            className='bg-gray-50 border border-gray-200 rounded-lg p-4'
                                        >
                                            <p className='font-bold text-greenDarkest'>
                                                {access.role?.module?.key}:{access.role?.name}
                                            </p>
                                            <p className='text-gray-600 text-sm'>
                                                {access.status === AccessStatus.Pending ? 'Pending Approval' : 'Active'}
                                                {' · '}
                                                {access.organization?.name ?? 'Platform-wide'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </PortalTemplate>
        );
    }
}

export default withRouter(AdminAccountDetailPage);
