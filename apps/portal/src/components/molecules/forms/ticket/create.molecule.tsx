// NPM Modules
import { Alert, Button, Form, Input, Select, SelectItem } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import DepartmentDTO from '@mayday-command/utils/dtos/Department.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import TagDTO from '@mayday-command/utils/dtos/Tag.dto';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import { ticketCreateSchema } from '@mayday-command/utils/schema/ticket.schema';

// Custom Modules
import AttachmentPicker from 'components/molecules/attachment-picker.molecule';
import MessageEditor from 'components/molecules/message-editor.molecule';
import { hasAnyRole } from 'utils/access/hasRole';
import AccountContext from 'utils/context/account.context';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { priorityDetails, typeDetails } from 'utils/helpers/ticket-labels';

/** The choices, the values picked so far, the files chosen, and the messages to show. */
interface FormState {
    assignedAccountID: string;
    assigneeList: AccountDTO[];
    /** The message, as Markdown. */
    body: string;
    departmentID: string;
    departmentList: DepartmentDTO[];
    errorMessage: string;
    fieldErrors: Record<string, string>;
    fileList: File[];
    isSaving: boolean;
    memberList: AccountDTO[];
    organizationID: string;
    organizationList: OrganizationDTO[];
    priority: TicketPriority;
    requesterID: string;
    tagIDList: string[];
    tagList: TagDTO[];
    type: TicketType;
}

const inputClassNames = { inputWrapper: ['pl-6! py-6!'], label: 'font-bold text-greenDarkest! text-md' };
const selectClassNames = { label: 'font-bold text-greenDarkest! text-md' };

/** Opens a ticket with its first message and attachments, then returns to the ticket list. */
export default class TicketCreateForm extends React.Component<Record<string, never>, FormState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            assignedAccountID: '',
            assigneeList: [],
            body: '',
            departmentID: '',
            departmentList: [],
            errorMessage: '',
            fieldErrors: {},
            fileList: [],
            isSaving: false,
            memberList: [],
            organizationID: '',
            organizationList: [],
            priority: TicketPriority.Normal,
            requesterID: '',
            tagIDList: [],
            tagList: [],
            type: TicketType.General
        };
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    componentDidMount(): void {
        this.onLoadDepartments();
        this.onLoadOrganizations();

        if (this.isStaff) {
            this.onLoadTags();
        }
    }

    /** Reloads what depends on a choice just made: the organization's members, or the department's members. The
     * requester or assignee picked from the old list is cleared. */
    private afterChoose(field: string, value: string) {
        if (!this.isStaff) {
            return;
        }

        if (field === 'organizationID') {
            this.setState({ memberList: [], requesterID: '' });

            if (value) {
                this.onLoadMembers(value);
            }
        } else if (field === 'departmentID') {
            this.setState({ assignedAccountID: '', assigneeList: [] });

            if (value) {
                this.onLoadDepartmentMembers(value);
            }
        }
    }

    /** Drops one field's message once its value changes. */
    private clearFieldError(field: string) {
        this.setState((state) => ({ fieldErrors: { ...state.fieldErrors, [field]: '' } }));
    }

    private handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const {
            assignedAccountID,
            body: message,
            departmentID,
            fileList,
            organizationID,
            priority,
            requesterID,
            tagIDList,
            type
        } = this.state;
        const result = ticketCreateSchema.safeParse({
            assignedAccountID: this.isStaff ? assignedAccountID || undefined : undefined,
            body: message,
            departmentID: departmentID || undefined,
            organizationID,
            priority,
            requesterID: this.isStaff ? requesterID || undefined : undefined,
            subject: String(formData.get('subject') ?? ''),
            tagIDList: this.isStaff && tagIDList.length ? tagIDList : undefined,
            type
        });
        const fieldErrors = result.success ? {} : flattenZodError(result.error);

        if (this.isStaff && !requesterID) {
            fieldErrors.requesterID = 'Please choose who the ticket is for.';
        }

        if (!result.success || Object.keys(fieldErrors).length) {
            this.setState({ errorMessage: '', fieldErrors });
            return;
        }

        const body = new FormData();

        Object.entries(result.data).forEach(([key, value]) => {
            [value].flat().forEach((entry) => {
                if (entry) {
                    body.append(key, entry);
                }
            });
        });
        fileList.forEach((file) => body.append('files', file));
        this.submitAPICall(body);
    }

    /** Whether the signed-in account is platform staff, who also name the requester and may assign and tag. */
    private get isStaff(): boolean {
        return hasAnyRole(this.context, platformRoles);
    }

    /** A person's name for a choice, or their email when they have none. */
    private nameOf(account: AccountDTO): string {
        return [account.firstName, account.lastName].filter(Boolean).join(' ') || account.email;
    }

    /** The members of the chosen department, who can be assigned. */
    private async onLoadDepartmentMembers(departmentID: string) {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department/${departmentID}`,
            withCredentials: true
        })
            .then((res) => this.setState({ assigneeList: res.data.data.accountList ?? [] }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    private async onLoadDepartments() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department`,
            withCredentials: true
        })
            .then((res) => this.setState({ departmentList: res.data.data }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    /** The members of the chosen organization, who can be the requester. */
    private async onLoadMembers(organizationID: string) {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization/${organizationID}/member`,
            withCredentials: true
        })
            .then((res) => this.setState({ memberList: res.data.data }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    /** With only one organization to choose from, it's already picked. */
    private async onLoadOrganizations() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization`,
            withCredentials: true
        })
            .then((res) => {
                const organizationList: OrganizationDTO[] = res.data.data;

                const organizationID = organizationList.length === 1 ? String(organizationList[0].id) : '';

                this.setState({ organizationID, organizationList });
                this.afterChoose('organizationID', organizationID);
            })
            .catch((error) => console.log('Error Received:\n', error));
    }

    private async onLoadTags() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/tag`,
            withCredentials: true
        })
            .then((res) => this.setState({ tagList: res.data.data }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    /** A select over `options` whose one chosen key is kept in `field`. A key not among the options, as when the
     * select is cleared, becomes empty. */
    private renderSelect(
        field: 'assignedAccountID' | 'departmentID' | 'organizationID' | 'priority' | 'requesterID' | 'type',
        label: string,
        options: { key: string; label: string }[],
        isRequired: boolean
    ) {
        return (
            <Select
                classNames={selectClassNames}
                errorMessage={this.state.fieldErrors[field]}
                isInvalid={Boolean(this.state.fieldErrors[field])}
                isRequired={isRequired}
                label={label}
                labelPlacement='outside'
                name={field}
                popoverProps={{ dialogProps: { 'aria-label': label } }}
                onSelectionChange={(keys) => {
                    const selected = keys === 'all' ? undefined : String(Array.from(keys)[0]);
                    const option = options.find((candidate) => candidate.key === selected);

                    this.clearFieldError(field);
                    this.setState({ [field]: option?.key ?? '' } as Pick<FormState, typeof field>);
                    this.afterChoose(field, option?.key ?? '');
                }}
                placeholder='Choose one'
                selectedKeys={this.state[field] ? [this.state[field]] : []}
            >
                {options.map((option) => (
                    <SelectItem key={option.key}>{option.label}</SelectItem>
                ))}
            </Select>
        );
    }

    /** The staff-only fields: who the ticket is for, who it is assigned to, and its tags. */
    private renderStaffFields() {
        const { assigneeList, departmentID, memberList, tagIDList, tagList } = this.state;
        const self = this.context as AccountDTO;
        const requesters = [
            { key: self.id, label: 'Myself' },
            ...memberList
                .filter((member) => member.id !== self.id)
                .map((member) => ({ key: member.id, label: this.nameOf(member) }))
        ];
        const assignees = departmentID
            ? assigneeList.map((member) => ({ key: member.id, label: this.nameOf(member) }))
            : [{ key: self.id, label: 'Assign to me' }];

        return (
            <>
                {this.renderSelect('requesterID', 'Requester', requesters, true)}
                {this.renderSelect('assignedAccountID', 'Assignee (optional)', assignees, false)}
                <Select
                    classNames={selectClassNames}
                    label='Tags (optional)'
                    labelPlacement='outside'
                    popoverProps={{ dialogProps: { 'aria-label': 'Tags' } }}
                    onSelectionChange={(keys) =>
                        this.setState({ tagIDList: keys === 'all' ? [] : Array.from(keys).map(String) })
                    }
                    placeholder='Choose any'
                    selectedKeys={tagIDList}
                    selectionMode='multiple'
                >
                    {tagList.map((tag) => (
                        <SelectItem key={String(tag.id)}>{String(tag.label)}</SelectItem>
                    ))}
                </Select>
            </>
        );
    }

    private async submitAPICall(data: FormData) {
        this.setState({ errorMessage: '', fieldErrors: {}, isSaving: true });

        return await axios({
            data,
            headers: { 'Content-Type': 'multipart/form-data' },
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket`,
            withCredentials: true
        })
            .then((res) => Router.push(`/ticket/${res.data.data.id}`))
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isSaving: false });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { departmentList, errorMessage, fieldErrors, fileList, isSaving, organizationList } = this.state;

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
                <Form
                    aria-label='Create ticket'
                    className='flex flex-col gap-6 w-full'
                    onSubmit={this.handleSubmit}
                    validationBehavior='aria'
                >
                    {this.renderSelect(
                        'organizationID',
                        'Organization',
                        organizationList.map((organization) => ({
                            key: String(organization.id),
                            label: String(organization.name)
                        })),
                        true
                    )}
                    <Input
                        classNames={inputClassNames}
                        errorMessage={fieldErrors.subject}
                        isInvalid={Boolean(fieldErrors.subject)}
                        isRequired
                        label='Subject'
                        labelPlacement='outside'
                        name='subject'
                        onValueChange={() => this.clearFieldError('subject')}
                        placeholder='Ex. The printer is offline'
                        type='text'
                    />
                    <MessageEditor
                        errorMessage={fieldErrors.body}
                        id='ticket-body'
                        label='Message'
                        onChange={(markdown) => {
                            this.setState({ body: markdown });
                            this.clearFieldError('body');
                        }}
                        placeholder='Describe what you need.'
                        value={this.state.body}
                    />
                    {this.renderSelect(
                        'type',
                        'Type',
                        Object.values(TicketType).map((type) => ({ key: type, label: typeDetails[type].label })),
                        true
                    )}
                    {this.renderSelect(
                        'priority',
                        'Priority',
                        Object.values(TicketPriority).map((priority) => ({
                            key: priority,
                            label: priorityDetails[priority].label
                        })),
                        true
                    )}
                    {this.renderSelect(
                        'departmentID',
                        'Department (optional)',
                        departmentList
                            .filter((department) => department.isActive !== false)
                            .map((department) => ({ key: String(department.id), label: String(department.name) })),
                        false
                    )}
                    {this.isStaff && this.renderStaffFields()}
                    <AttachmentPicker
                        fileList={fileList}
                        id='ticket-files'
                        onFileListChange={(next) => this.setState({ fileList: next })}
                    />
                    <Button
                        className='bg-safetyYellow font-bold p-6 text-black text-lg uppercase w-full lg:w-1/2'
                        isLoading={isSaving}
                        type='submit'
                    >
                        Create Ticket
                    </Button>
                </Form>
            </div>
        );
    }
}
