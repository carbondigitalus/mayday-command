// NPM Modules
import { Alert, Button, Form, Input, Select, SelectItem } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import TeamDTO from '@mayday-command/utils/dtos/Team.dto';
import TicketTagDTO from '@mayday-command/utils/dtos/TicketTag.dto';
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
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';
import { priorityDetails, typeDetails } from 'utils/helpers/ticket-labels';

/** The choices, the values picked so far, the files chosen, and the messages to show. */
interface FormState {
    assignedAccountID: string;
    assigneeList: AccountDTO[];
    /** The message, as Markdown. */
    body: string;
    errorMessage: string;
    fieldErrors: Record<string, string>;
    fileList: File[];
    isSaving: boolean;
    memberList: AccountDTO[];
    organizationID: string;
    organizationList: OrganizationDTO[];
    priority: TicketPriority;
    requesterID: string;
    teamID: string;
    teamList: TeamDTO[];
    ticketTagIDList: string[];
    ticketTagList: TicketTagDTO[];
    type: TicketType;
}

const inputClassNames = { inputWrapper: ['pl-6! py-6!'], label: 'font-bold text-black! text-md' };
const selectClassNames = { label: 'font-bold text-black! text-md' };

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
            errorMessage: '',
            fieldErrors: {},
            fileList: [],
            isSaving: false,
            memberList: [],
            organizationID: '',
            organizationList: [],
            priority: TicketPriority.Normal,
            requesterID: '',
            teamID: '',
            teamList: [],
            ticketTagIDList: [],
            ticketTagList: [],
            type: TicketType.General
        };
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    componentDidMount(): void {
        void this.onLoadOrganizations();
        void this.onLoadTeams();

        if (this.isStaff) {
            void this.onLoadTicketTags();
        }
    }

    /** Reloads what depends on a choice just made: the organization's members, or the team's members. The
     * requester or assignee picked from the old list is cleared. */
    private afterChoose(field: string, value: string) {
        if (!this.isStaff) {
            return;
        }

        if (field === 'organizationID') {
            this.setState({ memberList: [], requesterID: '' });

            if (value) {
                void this.onLoadMembers(value);
            }
        } else if (field === 'teamID') {
            this.setState({ assignedAccountID: '', assigneeList: [] });

            if (value) {
                void this.onLoadTeamMembers(value);
            }
        }
    }

    /** Drops one field's message once its value changes. */
    private clearFieldError(field: string) {
        this.setState((state) => ({ fieldErrors: { ...state.fieldErrors, [field]: '' } }));
    }

    private handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const formData = new FormData(form);
        const {
            assignedAccountID,
            body: message,
            fileList,
            organizationID,
            priority,
            requesterID,
            teamID,
            ticketTagIDList,
            type
        } = this.state;
        const result = ticketCreateSchema.safeParse({
            assignedAccountID: this.isStaff ? assignedAccountID || undefined : undefined,
            body: message,
            organizationID,
            priority,
            requesterID: this.isStaff ? requesterID || undefined : undefined,
            subject: String(formData.get('subject') ?? ''),
            teamID: teamID || undefined,
            ticketTagIDList: this.isStaff && ticketTagIDList.length ? ticketTagIDList : undefined,
            type
        });
        const fieldErrors = result.success ? {} : flattenZodError(result.error);

        if (this.isStaff && !requesterID) {
            fieldErrors.requesterID = 'Please choose who the ticket is for.';
        }

        if (!result.success || Object.keys(fieldErrors).length) {
            this.setState({ errorMessage: '', fieldErrors }, () => focusFirstInvalidField(form));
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
        void this.submitAPICall(body);
    }

    /** Whether the signed-in account is platform staff, who also name the requester and may assign and add ticket
     * tags. */
    private get isStaff(): boolean {
        return hasAnyRole(this.context, platformRoles);
    }

    /** A person's name for a choice, or their email when they have none. */
    private nameOf(account: AccountDTO): string {
        return [account.firstName, account.lastName].filter(Boolean).join(' ') || account.email;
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

    /** The members of the chosen team, who can be assigned. */
    private async onLoadTeamMembers(teamID: string) {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/team/${teamID}`,
            withCredentials: true
        })
            .then((res) => this.setState({ assigneeList: res.data.data.accountList ?? [] }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    private async onLoadTeams() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/team`,
            withCredentials: true
        })
            .then((res) => this.setState({ teamList: res.data.data }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    private async onLoadTicketTags() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket-tag`,
            withCredentials: true
        })
            .then((res) => this.setState({ ticketTagList: res.data.data }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    /** A select over `options` whose one chosen key is kept in `field`. A key not among the options, as when the
     * select is cleared, becomes empty. */
    private renderSelect(
        field: 'assignedAccountID' | 'organizationID' | 'priority' | 'requesterID' | 'teamID' | 'type',
        label: string,
        options: { key: string; label: string }[],
        isRequired: boolean
    ) {
        return (
            <Select
                classNames={selectClassNames}
                {...fieldErrorProps(this.state.fieldErrors, field)}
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

    /** The staff-only fields: who the ticket is for, who it is assigned to, and its ticket tags. */
    private renderStaffFields() {
        const { assigneeList, memberList, teamID, ticketTagIDList, ticketTagList } = this.state;
        const self = this.context as AccountDTO;
        const requesters = [
            { key: self.id, label: 'Myself' },
            ...memberList
                .filter((member) => member.id !== self.id)
                .map((member) => ({ key: member.id, label: this.nameOf(member) }))
        ];
        const assignees = teamID
            ? assigneeList.map((member) => ({ key: member.id, label: this.nameOf(member) }))
            : [{ key: self.id, label: 'Assign to me' }];

        return (
            <>
                {this.renderSelect('requesterID', 'Requester', requesters, true)}
                {this.renderSelect('assignedAccountID', 'Assignee (optional)', assignees, false)}
                <Select
                    classNames={selectClassNames}
                    label='Ticket Tags (optional)'
                    labelPlacement='outside'
                    popoverProps={{ dialogProps: { 'aria-label': 'Ticket Tags' } }}
                    onSelectionChange={(keys) =>
                        this.setState({ ticketTagIDList: keys === 'all' ? [] : Array.from(keys).map(String) })
                    }
                    placeholder='Choose any'
                    selectedKeys={ticketTagIDList}
                    selectionMode='multiple'
                >
                    {ticketTagList.map((ticketTag) => (
                        <SelectItem key={String(ticketTag.id)}>{String(ticketTag.label)}</SelectItem>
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
        const { errorMessage, fieldErrors, fileList, isSaving, organizationList, teamList } = this.state;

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
                <Form aria-label='Create ticket' className='flex flex-col gap-6 w-full' onSubmit={this.handleSubmit}>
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
                        {...fieldErrorProps(fieldErrors, 'subject')}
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
                        'teamID',
                        'Team (optional)',
                        teamList
                            .filter((team) => team.isActive !== false)
                            .map((team) => ({ key: String(team.id), label: String(team.name) })),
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
