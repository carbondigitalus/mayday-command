// NPM Modules
import { Alert, Button, Select, SelectItem } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import { accountRoleDetails, platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import AccountContext from 'utils/context/account.context';

/** The account whose role is changed. */
interface FormProps {
    accountID: string;
    /** Called once the API has saved the new role. */
    onRoleChange: (role: AccountRole) => void;
    role?: AccountRole | null;
}

/** The chosen role, whether it awaits confirmation, and the request's saving and error state. */
interface FormState {
    errorMessage: string;
    isConfirming: boolean;
    isSaving: boolean;
    selectedRole: AccountRole | null;
}

/** Lets a platform admin change an account's role, confirming first when the account would stop being platform staff.
 * Reads the signed-in account from context, so changing your own role reloads the page to recheck access. */
export default class AccountRoleForm extends React.Component<FormProps, FormState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: FormProps) {
        super(props);

        this.state = { errorMessage: '', isConfirming: false, isSaving: false, selectedRole: props.role ?? null };
        this.handleCancelClick = this.handleCancelClick.bind(this);
        this.handleSaveClick = this.handleSaveClick.bind(this);
        this.submitAPICall = this.submitAPICall.bind(this);
    }

    private handleCancelClick() {
        this.setState({ isConfirming: false, selectedRole: this.props.role ?? null });
    }

    private handleSaveClick() {
        const { selectedRole } = this.state;
        const { role } = this.props;
        const isLeavingStaff =
            !!role && platformRoles.includes(role) && !!selectedRole && !platformRoles.includes(selectedRole);

        if (isLeavingStaff) {
            this.setState({ errorMessage: '', isConfirming: true });
            return;
        }

        this.submitAPICall();
    }

    private async submitAPICall() {
        const { selectedRole } = this.state;
        if (!selectedRole) {
            return;
        }

        this.setState({ errorMessage: '', isSaving: true });

        return await axios({
            data: { role: selectedRole },
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin/${this.props.accountID}/role`,
            withCredentials: true
        })
            .then(() => {
                if (this.context?.id === this.props.accountID) {
                    Router.reload();
                    return;
                }

                this.setState({ isConfirming: false, isSaving: false });
                this.props.onRoleChange(selectedRole);
            })
            .catch((error) => {
                this.setState({
                    errorMessage: getAPIErrorMessage(error),
                    isConfirming: false,
                    isSaving: false,
                    selectedRole: this.props.role ?? null
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, isConfirming, isSaving, selectedRole } = this.state;

        return (
            <div className='mb-8'>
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

                <div className='flex gap-4 items-end'>
                    <Select
                        className='max-w-xs'
                        description={selectedRole ? accountRoleDetails[selectedRole].description : undefined}
                        isDisabled={isConfirming || isSaving}
                        label='Change role'
                        labelPlacement='outside'
                        onSelectionChange={(keys) => {
                            const key = keys === 'all' ? undefined : Array.from(keys)[0];
                            const role = Object.values(AccountRole).find((value) => value === key);

                            /** Choosing the selected role again clears the selection; keep it instead. */
                            if (role) {
                                this.setState({ selectedRole: role });
                            }
                        }}
                        placeholder='No role'
                        selectedKeys={selectedRole ? [selectedRole] : []}
                    >
                        {Object.values(AccountRole).map((role) => (
                            <SelectItem key={role}>{accountRoleDetails[role].label}</SelectItem>
                        ))}
                    </Select>
                    {!isConfirming && (
                        <Button
                            className='bg-safetyYellow font-bold text-black uppercase'
                            isDisabled={!selectedRole || selectedRole === this.props.role}
                            isLoading={isSaving}
                            onPress={this.handleSaveClick}
                        >
                            Save Role
                        </Button>
                    )}
                </div>

                {isConfirming && (
                    <div className='bg-red-50 border border-red-200 mt-8 p-4 rounded-lg'>
                        <p className='mb-4 text-red-700'>
                            This account will be removed from every department and unassigned from its active tickets.
                        </p>
                        <div className='flex gap-4'>
                            <Button
                                className='bg-red-600 font-bold text-white uppercase'
                                isLoading={isSaving}
                                onPress={this.submitAPICall}
                            >
                                Yes, Change Role
                            </Button>
                            <Button
                                className='font-bold uppercase'
                                isDisabled={isSaving}
                                onPress={this.handleCancelClick}
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        );
    }
}
