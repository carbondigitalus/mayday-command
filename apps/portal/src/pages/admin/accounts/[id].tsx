// NPM Modules
import { Alert, Button, Chip } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Shared Modules
import { accountRoleDetails } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AccountRoleForm from 'components/molecules/forms/account/role.molecule';
import MemberRoleButton from 'components/molecules/forms/organization/member-role.molecule';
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
 * directly. Shows the account's platform role and organizations, can change that role and the account's role in each
 * organization, and can deactivate or reactivate it. */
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
        void this.onLoadAccount();
    }

    /** This page has no `getStaticProps`/`getServerSideProps`, so on a hard
     * load Next pre-renders it with an empty `router.query` and only fills
     * in `id` after hydration — after `componentDidMount` has already run.
     * Client-side navigation has the id at mount and never reaches this. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            void this.onLoadAccount();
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
                /** The reply has no memberships, so it updates the loaded account rather than replacing it. */
                this.setState({ account: { ...account, ...res.data.data }, isTogglingActive: false });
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

    /** Shows the account's new role in the organization with `organizationID`. */
    private handleMemberRoleChange(organizationID: string, role: AccountRole) {
        this.setState(({ account }) => ({
            account: account && {
                ...account,
                membershipList: account.membershipList?.map((membership) =>
                    membership.organization?.id === organizationID ? { ...membership, role } : membership
                )
            },
            isError: false
        }));
    }

    render() {
        const { account, errorMessage, isError, isLoadingAccount } = this.state;

        return (
            <AdminTemplate documentTitle='Account Details | Admin' pageTitle='Account Administration'>
                <div className='page-content'>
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
                                    <p className='font-bold text-sm uppercase'>Platform Role</p>
                                    <p>{account.role ? accountRoleDetails[account.role].label : 'No platform role'}</p>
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

                            <h2 className='border-b-4 border-safetyYellow font-bold mb-3 pb-2 text-black text-lg'>
                                Organizations
                            </h2>

                            {(account.membershipList ?? []).length === 0 && (
                                <p>This account does not belong to any organizations.</p>
                            )}

                            {(account.membershipList ?? []).length > 0 && (
                                <div className='flex flex-col gap-4'>
                                    {(account.membershipList ?? []).map(
                                        ({ organization, role }) =>
                                            organization?.id && (
                                                <div
                                                    key={organization.id}
                                                    className='bg-black border-l-8 border-safetyYellow rounded-lg flex gap-4 items-center justify-between p-4'
                                                >
                                                    <div>
                                                        <p className='font-bold text-safetyYellow'>
                                                            {organization.name}
                                                        </p>
                                                        <p className='text-sm text-white'>
                                                            {accountRoleDetails[role].label}
                                                        </p>
                                                    </div>
                                                    <MemberRoleButton
                                                        accountID={this.accountID}
                                                        onError={(errorMessage) =>
                                                            this.setState({ errorMessage, isError: true })
                                                        }
                                                        onRoleChange={(nextRole) =>
                                                            this.handleMemberRoleChange(organization.id, nextRole)
                                                        }
                                                        organizationID={organization.id}
                                                        role={role}
                                                    />
                                                </div>
                                            )
                                    )}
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
