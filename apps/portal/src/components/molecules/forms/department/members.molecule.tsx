// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import { accountRoleDetails } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';

// Custom Modules
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The department and the members it had when loaded. */
interface FormProps {
    departmentID: string;
    memberList: AccountDTO[];
}

/** The members, the search and its results, and which request is in flight. */
interface FormState {
    /** The account being added or removed. */
    busyID: string | null;
    /** The member whose removal awaits confirmation. */
    confirmingID: string | null;
    errorMessage: string;
    isSearching: boolean;
    memberList: AccountDTO[];
    /** Platform staff the last search found, or null before any search. */
    resultList: AccountDTO[] | null;
    search: string;
}

/** A member or search result: who they are, with the buttons that act on them. */
function accountRow(account: AccountDTO, actions: React.ReactNode) {
    return (
        <li
            className='bg-black border-l-8 border-safetyYellow flex items-center justify-between p-4 rounded-lg'
            key={account.id}
        >
            <div>
                <p className='font-bold text-safetyYellow'>
                    {account.firstName} {account.lastName}
                </p>
                <p className='text-sm text-white'>{account.email}</p>
                {account.role && <p className='text-sm text-white'>{accountRoleDetails[account.role].label}</p>}
            </div>
            <div className='flex gap-2'>{actions}</div>
        </li>
    );
}

/** Searches active platform staff to add to a department, and lists and removes its members. */
export default class DepartmentMembersForm extends React.Component<FormProps, FormState> {
    constructor(props: FormProps) {
        super(props);

        this.state = {
            busyID: null,
            confirmingID: null,
            errorMessage: '',
            isSearching: false,
            memberList: props.memberList,
            resultList: null,
            search: ''
        };
        this.handleSearchSubmit = this.handleSearchSubmit.bind(this);
    }

    private get memberURL(): string {
        return `${process.env.NEXT_PUBLIC_API_URL}/department/member/${this.props.departmentID}`;
    }

    private async handleAddClick(account: AccountDTO) {
        this.setState({ busyID: account.id ?? null, errorMessage: '' });

        return await axios({
            data: { accountID: account.id },
            method: 'post',
            url: this.memberURL,
            withCredentials: true
        })
            .then(() => {
                this.setState((state) => ({ busyID: null, memberList: [...state.memberList, account] }));
            })
            .catch((error) => this.showError(error));
    }

    private async handleRemoveClick(accountID: string) {
        this.setState({ busyID: accountID, errorMessage: '' });

        return await axios({
            data: { accountID },
            method: 'delete',
            url: this.memberURL,
            withCredentials: true
        })
            .then(() => {
                this.setState((state) => ({
                    busyID: null,
                    confirmingID: null,
                    memberList: state.memberList.filter((member) => member.id !== accountID)
                }));
            })
            .catch((error) => this.showError(error));
    }

    private async handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        this.setState({ errorMessage: '', isSearching: true });

        return await axios({
            method: 'get',
            params: { isActive: 'true', isPlatformStaff: 'true', search: this.state.search.trim() || undefined },
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isSearching: false, resultList: res.data.data.data });
            })
            .catch((error) => this.showError(error));
    }

    private showError(error: Parameters<typeof getAPIErrorMessage>[0]) {
        this.setState({
            busyID: null,
            confirmingID: null,
            errorMessage: getAPIErrorMessage(error),
            isSearching: false
        });
        console.log('Error Received:\n', error);
    }

    render() {
        const { busyID, confirmingID, errorMessage, isSearching, memberList, resultList, search } = this.state;
        /** People already in the department aren't offered. */
        const candidateList = resultList?.filter((result) => !memberList.some((member) => member.id === result.id));

        return (
            <div>
                {errorMessage && (
                    <Alert
                        aria-live='assertive'
                        className='mb-4'
                        color='danger'
                        description={errorMessage}
                        role='alert'
                        title='Error Received'
                        variant='faded'
                    />
                )}

                <h3 className='font-bold mb-2 text-black text-lg'>Add a member</h3>
                <Form
                    aria-label='Find platform staff'
                    className='flex flex-row gap-4 items-end mb-4'
                    onSubmit={this.handleSearchSubmit}
                >
                    <Input
                        label='Search platform staff'
                        labelPlacement='outside'
                        onValueChange={(value) => this.setState({ search: value })}
                        placeholder='Name or email'
                        value={search}
                    />
                    <Button
                        className='bg-safetyYellow font-bold text-black uppercase'
                        isLoading={isSearching}
                        type='submit'
                    >
                        Search
                    </Button>
                </Form>

                {resultList?.length === 0 && <p>No platform staff match that search.</p>}
                {!!resultList?.length && candidateList?.length === 0 && (
                    <p>Everyone matching that search is already a member.</p>
                )}

                <ul aria-label='Search results' className='flex flex-col gap-3'>
                    {candidateList?.map((candidate) =>
                        accountRow(
                            candidate,
                            <Button
                                aria-label={`Add ${candidate.email}`}
                                className='bg-safetyYellow font-bold text-black'
                                isDisabled={busyID !== null}
                                isLoading={busyID === candidate.id}
                                onPress={() => this.handleAddClick(candidate)}
                            >
                                Add
                            </Button>
                        )
                    )}
                </ul>

                <h3 className='font-bold mb-2 mt-8 text-black text-lg'>Current members</h3>
                {memberList.length === 0 && <p>This department has no members yet.</p>}

                <ul aria-label='Members' className='flex flex-col gap-3'>
                    {memberList.map((member) =>
                        accountRow(
                            member,
                            confirmingID === member.id ? (
                                <div className='flex flex-col gap-2 items-end max-w-xs'>
                                    <p className='text-sm text-white'>
                                        Their active tickets in this department will be unassigned.
                                    </p>
                                    <div className='flex gap-2'>
                                        <Button
                                            className='bg-red-600 font-bold text-white'
                                            isLoading={busyID === member.id}
                                            onPress={() => this.handleRemoveClick(String(member.id))}
                                        >
                                            Yes, Remove
                                        </Button>
                                        <Button
                                            className='font-bold'
                                            isDisabled={busyID === member.id}
                                            onPress={() => this.setState({ confirmingID: null })}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <Button
                                    aria-label={`Remove ${member.email}`}
                                    className='bg-red-600 font-bold text-white'
                                    onPress={() => this.setState({ confirmingID: member.id ?? null })}
                                >
                                    Remove
                                </Button>
                            )
                        )
                    )}
                </ul>
            </div>
        );
    }
}
