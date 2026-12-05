// NPM Modules
import { Alert, Button, Chip } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Shared Modules
import { accountRoleDetails } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';

// Custom Modules
import AccountRoleForm from 'components/molecules/forms/account/role.molecule';
import { AdminTemplate } from 'components/templates';

/** The router, for the account ID in the URL. */
interface PageProps {
    router: NextRouter;
}

/** The account, and the loading, error and activation-toggle state. */
interface PageState {
    account: AccountDTO | null;
    errorMessage: string;
    isError: boolean;
    isLoadingAccount: boolean;
    isTogglingActive: boolean;
}

/** platform:admin-only detail view of a single account — the operational replacement for querying the database
 * directly. Shows the account's role and organizations, can change the role, and can deactivate or reactivate it. */
class AdminAccountDetailPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            account: null,
            errorMessage: '',
            isError: false,
            isLoadingAccount: true,
            isTogglingActive: false
        };

        this.handleToggleActiveClick = this.handleToggleActiveClick.bind(this);
    }

    componentDidMount(): void {
        this.onLoadAccount();
    }

    /** This page has no `getStaticProps`/`getServerSideProps`, so on a hard
     * load Next pre-renders it with an empty `router.query` and only fills
     * in `id` after hydration — after `componentDidMount` has already run.
     * Client-side navigation has the id at mount and never reaches this. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            this.onLoadAccount();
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

    render() {
        const { account, errorMessage, isError, isLoadingAccount } = this.state;

        return (
            <AdminTemplate pageTitle='Account Administration'>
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
                            <div className='bg-black flex items-center justify-between mb-6 p-6 rounded-2xl'>
                                <div>
                                    <h1 className='font-bold text-3xl text-safetyYellow'>
                                        {account.firstName} {account.lastName}
                                    </h1>
                                    <p className='text-white'>{account.email}</p>
                                </div>
                                <Button
                                    className={
                                        account.isActive
                                            ? 'bg-red-600 hover:bg-red-700 font-bold text-white uppercase'
                                            : 'bg-safetyYellow font-bold text-black uppercase'
                                    }
                                    isLoading={this.state.isTogglingActive}
                                    onPress={this.handleToggleActiveClick}
                                >
                                    {account.isActive ? 'Deactivate' : 'Reactivate'}
                                </Button>
                            </div>

                            <div className='flex flex-wrap gap-4 mb-8'>
                                <div className='bg-safetyYellow min-w-48 p-4 rounded-2xl text-black'>
                                    <p className='font-bold text-sm uppercase'>Role</p>
                                    <p>{account.role ? accountRoleDetails[account.role].label : 'No role'}</p>
                                </div>
                                <div className='bg-safetyYellow min-w-48 p-4 rounded-2xl text-black'>
                                    <p className='font-bold text-sm uppercase'>Account Status</p>
                                    <Chip color={account.isActive ? 'success' : 'danger'} variant='solid'>
                                        {account.isActive ? 'Active' : 'Deactivated'}
                                    </Chip>
                                </div>
                            </div>

                            <AccountRoleForm
                                accountID={this.accountID}
                                key={this.accountID}
                                onRoleChange={(role) => this.setState({ account: { ...account, role } })}
                                role={account.role}
                            />

                            <h3 className='border-b-4 border-safetyYellow font-bold mb-3 pb-2 text-black text-lg'>
                                Organizations
                            </h3>

                            {(account.organizationList ?? []).length === 0 && (
                                <p>This account does not belong to any organizations.</p>
                            )}

                            {(account.organizationList ?? []).length > 0 && (
                                <div className='flex flex-col gap-4'>
                                    {(account.organizationList ?? []).map((organization) => (
                                        <div
                                            key={organization.id}
                                            className='bg-black border-l-8 border-safetyYellow rounded-lg p-4'
                                        >
                                            <p className='font-bold text-safetyYellow'>{organization.name}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}

export default withRouter(AdminAccountDetailPage);
