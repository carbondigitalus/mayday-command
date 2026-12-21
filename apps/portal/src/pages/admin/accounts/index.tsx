// NPM Modules
import { Alert, Button, Chip, Form, Input, Link, Select, SelectItem } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import { accountRoleDetails } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';

// Custom Modules
import { AdminTemplate } from 'components/templates';

/** The status filter's choices, as the API's `isActive` query value. Empty means every account. */
const statusOptions: { key: 'false' | 'true'; label: string }[] = [
    { key: 'true', label: 'Active' },
    { key: 'false', label: 'Deactivated' }
];

/** The search filters, the current page of accounts, and the request's loading and error state. */
interface PageState {
    accounts: AccountDTO[];
    errorMessage: string;
    isError: boolean;
    isActive: '' | 'false' | 'true';
    isLoading: boolean;
    limit: number;
    page: number;
    search: string;
    total: number;
}

const defaultPageLimit = 25;

/** platform:admin-only search/list page — the operational replacement for
 * querying the database directly to look up an account. */
export default class AdminAccountsPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            accounts: [],
            errorMessage: '',
            isActive: '',
            isError: false,
            isLoading: true,
            limit: defaultPageLimit,
            page: 1,
            search: '',
            total: 0
        };

        this.handleSearchSubmit = this.handleSearchSubmit.bind(this);
    }

    componentDidMount(): void {
        void this.onLoadAccounts(1);
    }

    private async onLoadAccounts(page: number) {
        this.setState({ isLoading: true });

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin`,
            params: {
                isActive: this.state.isActive || undefined,
                search: this.state.search || undefined,
                page,
                limit: this.state.limit
            },
            withCredentials: true
        })
            .then((res) => {
                this.setState({
                    accounts: res.data.data.data,
                    total: res.data.data.total,
                    page: res.data.data.page,
                    isLoading: false
                });
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to load accounts.',
                    isLoading: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void this.onLoadAccounts(1);
    }

    render() {
        const { accounts, isError, errorMessage, isLoading, limit, page, total } = this.state;
        const hasNextPage = page * limit < total;

        return (
            <AdminTemplate documentTitle='Accounts | Admin' pageTitle='Account Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Account Search
                    </h1>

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

                    <Form
                        className='bg-black flex flex-wrap gap-4 items-end mb-6 p-6 rounded-2xl w-full max-w-2xl'
                        onSubmit={this.handleSearchSubmit}
                    >
                        <Input
                            classNames={{ label: 'font-bold text-md text-white!' }}
                            label='Search'
                            labelPlacement='outside'
                            name='search'
                            placeholder='Name or email'
                            value={this.state.search}
                            onValueChange={(value) => this.setState({ search: value })}
                        />
                        <Select
                            classNames={{ label: 'font-bold text-md text-white!' }}
                            label='Status'
                            labelPlacement='outside'
                            popoverProps={{ dialogProps: { 'aria-label': 'Status' } }}
                            placeholder='All'
                            selectedKeys={this.state.isActive ? [this.state.isActive] : []}
                            onSelectionChange={(keys) => {
                                const selected = keys === 'all' ? undefined : Array.from(keys)[0];
                                const option = statusOptions.find((status) => status.key === selected);

                                this.setState({ isActive: option?.key ?? '' });
                            }}
                        >
                            {statusOptions.map((status) => (
                                <SelectItem key={status.key}>{status.label}</SelectItem>
                            ))}
                        </Select>
                        <Button className='bg-safetyYellow font-bold text-black uppercase' type='submit'>
                            Search
                        </Button>
                    </Form>

                    {isLoading && <p>Loading accounts...</p>}

                    {!isLoading && accounts.length === 0 && <p>No accounts match that search.</p>}

                    {!isLoading && accounts.length > 0 && (
                        <div className='flex flex-col gap-4'>
                            {accounts.map((account) => (
                                <Link key={account.id} href={`/admin/accounts/${account.id}`}>
                                    <div className='bg-black border-l-8 border-safetyYellow rounded-lg flex items-center justify-between p-4 w-full'>
                                        <div>
                                            <p className='font-bold text-safetyYellow'>
                                                {account.firstName} {account.lastName}
                                            </p>
                                            <p className='text-sm text-white'>{account.email}</p>
                                            <p className='text-sm text-white'>
                                                {account.role
                                                    ? accountRoleDetails[account.role].label
                                                    : 'No platform role'}
                                            </p>
                                        </div>
                                        <Chip color={account.isActive ? 'success' : 'danger'} variant='solid'>
                                            {account.isActive ? 'Active' : 'Deactivated'}
                                        </Chip>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    {!isLoading && total > limit && (
                        <div className='flex gap-4 items-center justify-end mt-6'>
                            <p className='font-bold text-black text-sm'>
                                Page {page} of {Math.max(1, Math.ceil(total / limit))}
                            </p>
                            <Button
                                className='bg-safetyYellow font-bold text-black'
                                isDisabled={page <= 1}
                                onPress={() => this.onLoadAccounts(page - 1)}
                            >
                                Previous
                            </Button>
                            <Button
                                className='bg-safetyYellow font-bold text-black'
                                isDisabled={!hasNextPage}
                                onPress={() => this.onLoadAccounts(page + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}
