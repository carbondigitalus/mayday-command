// NPM Modules
import { Alert, Button, Chip, Form, Input, Link, Select, SelectItem } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import { PortalTemplate } from 'components/templates';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import AccountStatus from '@mayday-command/utils/enums/AccountStatus.enum';
import AccountType from '@mayday-command/utils/enums/AccountType.enum';

interface PageState {
    accountStatus: string;
    accountType: string;
    accounts: AccountDTO[];
    errorMessage: string;
    isError: boolean;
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
            accountStatus: '',
            accountType: '',
            accounts: [],
            errorMessage: '',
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
        this.onLoadAccounts(1);
    }

    private async onLoadAccounts(page: number) {
        this.setState({ isLoading: true });

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin`,
            params: {
                search: this.state.search || undefined,
                accountType: this.state.accountType || undefined,
                accountStatus: this.state.accountStatus || undefined,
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
        this.onLoadAccounts(1);
    }

    render() {
        const { accounts, isError, errorMessage, isLoading, limit, page, total } = this.state;
        const hasNextPage = page * limit < total;

        return (
            <PortalTemplate pageTitle='User Administration'>
                <div className='mx-20 my-10'>
                    <h1 className='font-bold mb-6 text-3xl text-greenDarkest'>User Administration</h1>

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

                    <Form className='flex flex-wrap gap-4 items-end mb-6' onSubmit={this.handleSearchSubmit}>
                        <Input
                            classNames={{ label: 'font-bold text-greenDarkest! text-md' }}
                            label='Search'
                            labelPlacement='outside'
                            name='search'
                            placeholder='Name or email'
                            value={this.state.search}
                            onValueChange={(value) => this.setState({ search: value })}
                        />
                        <Select
                            classNames={{ label: 'font-bold text-greenDarkest! text-md' }}
                            label='Account Type'
                            labelPlacement='outside'
                            placeholder='All'
                            selectedKeys={this.state.accountType ? [this.state.accountType] : []}
                            onSelectionChange={(keys) =>
                                this.setState({
                                    accountType: keys === 'all' ? '' : String(Array.from(keys)[0] ?? '')
                                })
                            }
                        >
                            {Object.values(AccountType).map((value) => (
                                <SelectItem key={value}>{value}</SelectItem>
                            ))}
                        </Select>
                        <Select
                            classNames={{ label: 'font-bold text-greenDarkest! text-md' }}
                            label='Account Status'
                            labelPlacement='outside'
                            placeholder='All'
                            selectedKeys={this.state.accountStatus ? [this.state.accountStatus] : []}
                            onSelectionChange={(keys) =>
                                this.setState({
                                    accountStatus: keys === 'all' ? '' : String(Array.from(keys)[0] ?? '')
                                })
                            }
                        >
                            {Object.values(AccountStatus).map((value) => (
                                <SelectItem key={value}>{value}</SelectItem>
                            ))}
                        </Select>
                        <Button className='bg-greenDarkest font-bold text-sandLight uppercase' type='submit'>
                            Search
                        </Button>
                    </Form>

                    {isLoading && <p>Loading accounts...</p>}

                    {!isLoading && accounts.length === 0 && <p>No accounts match that search.</p>}

                    {!isLoading && accounts.length > 0 && (
                        <div className='flex flex-col gap-4'>
                            {accounts.map((account) => (
                                <Link key={account.id} href={`/admin/${account.id}`}>
                                    <div className='bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between p-4 w-full'>
                                        <div>
                                            <p className='font-bold text-greenDarkest'>
                                                {account.firstName} {account.lastName}
                                            </p>
                                            <p className='text-gray-600 text-sm'>{account.email}</p>
                                            <p className='text-gray-600 text-sm'>{account.accountType}</p>
                                        </div>
                                        <Chip color={account.isActive ? 'success' : 'danger'} variant='flat'>
                                            {account.isActive ? 'Active' : 'Deactivated'}
                                        </Chip>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    {!isLoading && total > limit && (
                        <div className='flex gap-4 items-center justify-end mt-6'>
                            <p className='text-gray-600 text-sm'>
                                Page {page} of {Math.max(1, Math.ceil(total / limit))}
                            </p>
                            <Button isDisabled={page <= 1} onPress={() => this.onLoadAccounts(page - 1)}>
                                Previous
                            </Button>
                            <Button isDisabled={!hasNextPage} onPress={() => this.onLoadAccounts(page + 1)}>
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            </PortalTemplate>
        );
    }
}
