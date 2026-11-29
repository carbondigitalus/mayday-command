// NPM Modules
import { Alert, Button, Form, Input, Select, SelectItem } from '@heroui/react';
import { accountAccessSchema } from '@mayday-command/utils/schema/AccountAccess.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import MagazineRoleApplicationForm from './magazine-role-application.molecule';
import AccountContext from 'utils/context/account.context';
import AccessDTO from '@mayday-command/utils/dtos/Access.dto';
import AccessStatus from '@mayday-command/utils/enums/AccessStatus.enum';
import ModuleDTO from '@mayday-command/utils/dtos/Module.dto';
import RoleDTO from '@mayday-command/utils/dtos/Role.dto';

/** `magazine:*` roles that require a completed application (see
 * `MagazineRoleApplicationForm`) instead of the plain Request button.
 * `magazine:editor` is deliberately excluded — it's staff-only and never
 * self-requestable at all. */
const magazineApplicationRoleNames = ['columnist', 'contributor'];

interface PageProps {
    /** A `module:role` string (e.g. `magazine:contributor`) to preselect in
     * the "Request a Role" dropdown, typically from the `?role=` URL param.
     * Ignored unless that role is one this account can actually self-request. */
    preselectedRole?: string;
}

interface PageState {
    accessErrorMessage: string;
    accessList: AccessDTO[];
    fieldErrors: Record<string, string>;
    isAccessError: boolean;
    isLoadingAccess: boolean;
    isRequestError: boolean;
    isRequesting: boolean;
    requestErrorMessage: string;
    requestSuccessMessage: string;
    roleOptions: RoleDTO[];
    selectedRoleID: string;
}

/** Displays the account's own module-wide Access grants (Active and
 * Pending) and lets it self-request a self-requestable role. */
export default class AccountAccessForm extends React.Component<PageProps, PageState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    /** `module:role` -> role id, for the roles offered in the dropdown. */
    private roleIDByKey = new Map<string, string>();

    /** role id -> `module:role`, the reverse of `roleIDByKey`, so the
     * selected role's module/name can be resolved without another request. */
    private moduleAndRoleByID = new Map<string, string>();

    constructor(props: PageProps) {
        super(props);

        this.state = {
            accessErrorMessage: '',
            accessList: [],
            fieldErrors: {},
            isAccessError: false,
            isLoadingAccess: true,
            isRequestError: false,
            isRequesting: false,
            requestErrorMessage: '',
            requestSuccessMessage: '',
            roleOptions: [],
            selectedRoleID: ''
        };

        this.handleRequestSubmit = this.handleRequestSubmit.bind(this);
    }

    componentDidMount(): void {
        this.onLoadAccessList();
        this.onLoadRoleOptions();
    }

    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.preselectedRole !== this.props.preselectedRole) {
            this.applyPreselectedRole();
        }
    }

    /** Selects `props.preselectedRole` if it's one of the loaded options. Only
     * ever selects, never submits — the account still has to press Request. */
    private applyPreselectedRole() {
        const roleID = this.roleIDByKey.get((this.props.preselectedRole ?? '').toLowerCase());
        if (roleID) {
            this.setState({ selectedRoleID: roleID });
        }
    }

    private async onLoadAccessList() {
        const accountID = this.context?.id;
        if (!accountID) {
            this.setState({ isLoadingAccess: false });
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/account/${accountID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({
                    accessList: res.data.data,
                    isLoadingAccess: false
                });
            })
            .catch((error) => {
                this.setState({
                    isAccessError: true,
                    accessErrorMessage: error.response?.data?.message ?? 'Unable to load your roles.',
                    isLoadingAccess: false
                });
                console.log('Error Received:\n', error);
            });
    }

    /** Self-requestable roles this account's type is eligible for. */
    private async onLoadRoleOptions() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/role/module`,
            withCredentials: true
        })
            .then((res) => {
                const modules: ModuleDTO[] = res.data.data;
                const accountType = this.context?.accountType;
                const eligible = modules
                    .flatMap((moduleItem) =>
                        (moduleItem.roleList ?? []).map((role) => ({ moduleKey: moduleItem.key, role }))
                    )
                    .filter(({ role }) => role.isSelfRequestable)
                    .filter(
                        ({ role }) =>
                            !role.eligibleAccountTypes?.length || role.eligibleAccountTypes.includes(accountType)
                    );
                this.roleIDByKey = new Map(
                    eligible.map(({ moduleKey, role }) => [`${moduleKey}:${role.name}`, role.id])
                );
                this.moduleAndRoleByID = new Map(
                    eligible.map(({ moduleKey, role }) => [role.id, `${moduleKey}:${role.name}`])
                );
                this.setState({ roleOptions: eligible.map(({ role }) => role) }, () => this.applyPreselectedRole());
            })
            .catch((error) => {
                console.log('Error Received:\n', error);
            });
    }

    /** Whether the currently selected role is `magazine:columnist` or
     * `magazine:contributor` — these require `MagazineRoleApplicationForm`
     * instead of the plain Request button. */
    private isMagazineApplicationRoleSelected() {
        const moduleAndRole = this.moduleAndRoleByID.get(this.state.selectedRoleID);
        const [moduleKey, roleName] = (moduleAndRole ?? '').split(':');
        return moduleKey === 'magazine' && magazineApplicationRoleNames.includes(roleName);
    }

    private handleMagazineApplicationSuccess() {
        this.setState({
            selectedRoleID: '',
            requestSuccessMessage:
                'Your application has been sent to our Magazine Editor. We’ll be in touch if we’d like to schedule an interview, at our discretion.'
        });
        this.onLoadAccessList();
    }

    private async handleRequestSubmit(data: { roleID: string }) {
        this.setState({
            isRequesting: true,
            isRequestError: false,
            requestSuccessMessage: ''
        });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/self`,
            data,
            withCredentials: true
        })
            .then((res) => {
                const status = res.data?.data?.status;
                this.setState({
                    isRequesting: false,
                    requestSuccessMessage:
                        status === AccessStatus.Pending
                            ? 'Your request has been submitted and is awaiting approval.'
                            : 'Role granted!'
                });
                this.onLoadAccessList();
            })
            .catch((error) => {
                this.setState({
                    isRequestError: true,
                    requestErrorMessage: error.response?.data?.message ?? 'Unable to submit that request.',
                    isRequesting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        return (
            <AccountContext.Consumer>
                {(context) => (
                    <div>
                        <Form className='w-full flex flex-col gap-0'>
                            <Input
                                isDisabled
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={context.accountStatus}
                                label='Account Status'
                                labelPlacement='outside'
                                name='accountStatus'
                                type='text'
                            />
                            <Input
                                isDisabled
                                isRequired
                                classNames={{
                                    label: 'font-bold text-greenDarkest! text-md',
                                    inputWrapper: ['pl-6! py-6!']
                                }}
                                defaultValue={context.accountType}
                                label='Account Type'
                                labelPlacement='outside'
                                name='accountType'
                                type='text'
                            />
                        </Form>

                        <h3 className='font-bold mb-3 mt-6 text-greenDarkest text-lg'>My Roles</h3>

                        {this.state.isAccessError && (
                            <Alert
                                color='danger'
                                variant='faded'
                                title='Error Received'
                                description={this.state.accessErrorMessage}
                                role='alert'
                                aria-live='assertive'
                                className='mb-4'
                            />
                        )}

                        {this.state.isLoadingAccess && <p>Loading your roles...</p>}

                        {!this.state.isLoadingAccess && this.state.accessList.length === 0 && (
                            <p>You don&apos;t have any additional roles yet.</p>
                        )}

                        {!this.state.isLoadingAccess && this.state.accessList.length > 0 && (
                            <div className='flex flex-col gap-4 mb-8'>
                                {this.state.accessList.map((access) => (
                                    <div key={access.id} className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
                                        <p className='font-bold text-greenDarkest'>{access.role?.label}</p>
                                        <p className='text-gray-600 text-sm'>
                                            {access.status === AccessStatus.Pending ? 'Pending Approval' : 'Active'}
                                            {access.organization?.name ? ` · ${access.organization.name}` : ''}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}

                        <h3 className='font-bold mb-3 text-greenDarkest text-lg'>Request a Role</h3>

                        {this.state.isRequestError && (
                            <Alert
                                color='danger'
                                variant='faded'
                                title='Error Received'
                                description={this.state.requestErrorMessage}
                                role='alert'
                                aria-live='assertive'
                                className='mb-4'
                            />
                        )}

                        {this.state.requestSuccessMessage && (
                            <Alert
                                color='success'
                                variant='faded'
                                title='Request Submitted'
                                description={this.state.requestSuccessMessage}
                                role='status'
                                aria-live='polite'
                                className='mb-4'
                            />
                        )}

                        {this.state.roleOptions.length === 0 ? (
                            <p>There are no roles available to request right now.</p>
                        ) : (
                            <Form
                                className='flex gap-4 items-end'
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    const rawFormData = new FormData(event.currentTarget);
                                    const result = accountAccessSchema.safeParse({
                                        roleID: String(rawFormData.get('roleID') ?? '')
                                    });

                                    if (!result.success) {
                                        this.setState({ fieldErrors: flattenZodError(result.error) });
                                        return;
                                    }

                                    this.setState({ fieldErrors: {} });
                                    this.handleRequestSubmit(result.data);
                                }}
                            >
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
                                    selectedKeys={this.state.selectedRoleID ? [this.state.selectedRoleID] : []}
                                    onSelectionChange={(keys) =>
                                        this.setState({
                                            selectedRoleID: keys === 'all' ? '' : String(Array.from(keys)[0] ?? '')
                                        })
                                    }
                                >
                                    {this.state.roleOptions.map((role) => (
                                        <SelectItem key={role.id}>{role.label}</SelectItem>
                                    ))}
                                </Select>
                                {!this.isMagazineApplicationRoleSelected() && (
                                    <Button
                                        className='bg-greenDarkest font-bold p-6 text-sandLight text-lg uppercase'
                                        isLoading={this.state.isRequesting}
                                        type='submit'
                                    >
                                        Request
                                    </Button>
                                )}
                            </Form>
                        )}

                        {this.isMagazineApplicationRoleSelected() && (
                            <>
                                <h3 id='magazine-role-form' className='font-bold mb-2 text-greenDarkest text-xl'>
                                    Magazine Role Request Form
                                </h3>
                                <MagazineRoleApplicationForm
                                    roleID={this.state.selectedRoleID}
                                    onSuccess={() => this.handleMagazineApplicationSuccess()}
                                />
                            </>
                        )}
                    </div>
                )}
            </AccountContext.Consumer>
        );
    }
}
