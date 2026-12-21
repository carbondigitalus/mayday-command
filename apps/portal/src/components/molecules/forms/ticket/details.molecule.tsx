// NPM Modules
import { Alert, Button, Chip, Select, SelectItem } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import TeamDTO from '@mayday-command/utils/dtos/Team.dto';
import TicketDTO from '@mayday-command/utils/dtos/Ticket.dto';
import TicketTagDTO from '@mayday-command/utils/dtos/TicketTag.dto';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import { hasAnyRole } from 'utils/access/hasRole';
import { isReadOnlyOrganization } from 'utils/access/isReadOnlyOrganization';
import AccountContext from 'utils/context/account.context';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { personName } from 'utils/helpers/ticket-events';
import { priorityDetails, statusDetails, typeDetails } from 'utils/helpers/ticket-labels';

/** The ticket to show, and what to do with it after a change is saved. */
interface DetailsProps {
    onSaved: (ticket: TicketDTO) => void;
    ticket: TicketDTO;
}

/** What staff can choose from, and the request's state. */
interface DetailsState {
    assigneeList: AccountDTO[];
    errorMessage: string;
    isSaving: boolean;
    teamList: TeamDTO[];
    ticketTagList: TicketTagDTO[];
}

/** The key of the choice that clears a team or assignee. */
const noneKey = 'none';

/** A choice in a select. */
interface Option {
    key: string;
    label: string;
}

/** A date and time for display. */
function formatTime(value?: Date): string {
    return value ? new Date(value).toLocaleString('en-US') : '';
}

/** The panel beside a ticket. It shows the ticket's details, and lets people change what their role may. Staff change
 * the status, priority, type, team, assignee and ticket tags. A customer changes the priority, and closes or reopens
 * the ticket, and nothing once their organization is deactivated. Each choice is saved at once, one change at a time, and the updated ticket is passed to `onSaved`. Must
 * render inside the portal template, which provides the account. */
export default class TicketDetailsForm extends React.Component<DetailsProps, DetailsState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: DetailsProps) {
        super(props);

        this.state = { assigneeList: [], errorMessage: '', isSaving: false, teamList: [], ticketTagList: [] };
    }

    componentDidMount(): void {
        if (this.isStaff) {
            void this.onLoadTeams();
            void this.onLoadTicketTags();
            void this.onLoadAssignees();
        }
    }

    /** The assignee choices depend on the team, so they are loaded again when it changes. */
    componentDidUpdate(previousProps: DetailsProps): void {
        if (this.isStaff && previousProps.ticket.assignedTeam?.id !== this.props.ticket.assignedTeam?.id) {
            void this.onLoadAssignees();
        }
    }

    /** With a team, its members; without one, only the signed-in staff member. The current assignee is always
     * offered, so it can be shown as chosen. */
    private get assigneeOptions(): Option[] {
        const { assigneeList } = this.state;
        const { ticket } = this.props;
        const self = this.context as AccountDTO;
        const accounts: Pick<AccountDTO, 'firstName' | 'id' | 'lastName'>[] = ticket.assignedTeam
            ? assigneeList
            : [{ firstName: 'Assign to me', id: self.id, lastName: '' }];

        if (ticket.assignedAccount && !accounts.some((account) => account.id === ticket.assignedAccount?.id)) {
            accounts.push(ticket.assignedAccount);
        }

        return [
            { key: noneKey, label: 'Nobody' },
            ...accounts.map((account) => ({ key: String(account.id), label: personName(account) }))
        ];
    }

    private get isStaff(): boolean {
        return hasAnyRole(this.context, platformRoles);
    }

    private async onLoadAssignees() {
        const teamID = this.props.ticket.assignedTeam?.id;

        if (!teamID) {
            this.setState({ assigneeList: [] });
            return;
        }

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

    /** A label with its value. */
    private renderDetail(label: string, value: React.ReactNode) {
        return (
            <dl className='mb-3'>
                <dt className='font-bold text-black text-sm'>{label}</dt>
                <dd className='text-black'>{value}</dd>
            </dl>
        );
    }

    /** A select that saves `field` as soon as a choice is made. The choice with the none key saves `null`, which
     * clears the field. Choosing nothing, as when the chosen item is picked again, changes nothing. */
    private renderSelect(label: string, field: string, options: Option[], selectedKey: string) {
        return (
            <div className='flow-root mb-4'>
                <Select
                    classNames={{ label: 'font-bold text-black! text-sm' }}
                    isDisabled={this.state.isSaving}
                    label={label}
                    labelPlacement='outside'
                    popoverProps={{ dialogProps: { 'aria-label': label } }}
                    onSelectionChange={(keys) => {
                        if (keys === 'all' || keys.size === 0) {
                            return;
                        }

                        const selected = String(Array.from(keys)[0]);

                        void this.save({ [field]: selected === noneKey ? null : selected });
                    }}
                    selectedKeys={[selectedKey]}
                >
                    {options.map((option) => (
                        <SelectItem key={option.key}>{option.label}</SelectItem>
                    ))}
                </Select>
            </div>
        );
    }

    /** The ticket tags select, which saves the whole set of chosen ticket tags. */
    private renderTicketTags(ticket: TicketDTO) {
        const { isSaving, ticketTagList } = this.state;

        return (
            <div className='flow-root mb-4'>
                <Select
                    classNames={{ label: 'font-bold text-black! text-sm' }}
                    isDisabled={isSaving}
                    label='Ticket Tags'
                    labelPlacement='outside'
                    popoverProps={{ dialogProps: { 'aria-label': 'Ticket Tags' } }}
                    onSelectionChange={(keys) =>
                        this.save({ ticketTagIDList: keys === 'all' ? [] : Array.from(keys).map(String) })
                    }
                    placeholder='None'
                    selectedKeys={(ticket.ticketTagList ?? []).map((ticketTag) => String(ticketTag.id))}
                    selectionMode='multiple'
                >
                    {ticketTagList.map((ticketTag) => (
                        <SelectItem key={String(ticketTag.id)}>{String(ticketTag.label)}</SelectItem>
                    ))}
                </Select>
            </div>
        );
    }

    /** Sends one change, and passes on the updated ticket. */
    private async save(changes: Record<string, string | string[] | null>) {
        this.setState({ errorMessage: '', isSaving: true });

        return await axios({
            data: changes,
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket/${this.props.ticket.id}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isSaving: false });
                this.props.onSaved(res.data.data);
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isSaving: false });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, isSaving, teamList } = this.state;
        const { ticket } = this.props;
        const { isStaff } = this;
        const isLocked = ticket.status === TicketStatus.Locked;
        const isReadOnly = isReadOnlyOrganization(this.context, ticket.organization);
        const canReopen =
            !isReadOnly && (ticket.status === TicketStatus.Closed || ticket.status === TicketStatus.Resolved);
        const canClose = !isReadOnly && !isLocked && ticket.status !== TicketStatus.Closed;

        return (
            <aside
                aria-label='Ticket details'
                className='border-2 border-black/20 lg:shrink-0 lg:w-80 p-4 rounded-lg w-full'
            >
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
                <div>
                    {isStaff ? (
                        this.renderSelect(
                            'Status',
                            'status',
                            Object.values(TicketStatus).map((status) => ({
                                key: status,
                                label: statusDetails[status].label
                            })),
                            String(ticket.status)
                        )
                    ) : (
                        <>
                            {this.renderDetail(
                                'Status',
                                ticket.status && (
                                    <Chip color={statusDetails[ticket.status].color} variant='solid'>
                                        {statusDetails[ticket.status].label}
                                    </Chip>
                                )
                            )}
                            {(canClose || canReopen) && (
                                <div className='mb-3'>
                                    <Button
                                        className='bg-safetyYellow font-bold text-black'
                                        isDisabled={isSaving}
                                        onPress={() =>
                                            this.save({ status: canReopen ? TicketStatus.Open : TicketStatus.Closed })
                                        }
                                    >
                                        {canReopen ? 'Reopen Ticket' : 'Close Ticket'}
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                    {isStaff || (!isLocked && !isReadOnly)
                        ? this.renderSelect(
                              'Priority',
                              'priority',
                              Object.values(TicketPriority).map((priority) => ({
                                  key: priority,
                                  label: priorityDetails[priority].label
                              })),
                              String(ticket.priority)
                          )
                        : this.renderDetail(
                              'Priority',
                              ticket.priority && (
                                  <Chip color={priorityDetails[ticket.priority].color} variant='flat'>
                                      {priorityDetails[ticket.priority].label}
                                  </Chip>
                              )
                          )}
                    {isStaff
                        ? this.renderSelect(
                              'Type',
                              'type',
                              Object.values(TicketType).map((type) => ({ key: type, label: typeDetails[type].label })),
                              String(ticket.type)
                          )
                        : this.renderDetail('Type', ticket.type && typeDetails[ticket.type].label)}
                    {this.renderDetail('Organization', ticket.organization?.name)}
                    {this.renderDetail(
                        'Requester',
                        <>
                            {personName(ticket.requester, '')}
                            {ticket.requester?.email && <span className='block text-sm'>{ticket.requester.email}</span>}
                        </>
                    )}
                    {isStaff ? (
                        <>
                            {this.renderSelect(
                                'Team',
                                'teamID',
                                [
                                    { key: noneKey, label: 'None' },
                                    ...teamList
                                        .filter((team) => team.isActive !== false)
                                        .map((team) => ({
                                            key: String(team.id),
                                            label: String(team.name)
                                        }))
                                ],
                                ticket.assignedTeam?.id ?? noneKey
                            )}
                            {this.renderSelect(
                                'Assignee',
                                'assignedAccountID',
                                this.assigneeOptions,
                                ticket.assignedAccount?.id ?? noneKey
                            )}
                            {this.renderTicketTags(ticket)}
                        </>
                    ) : (
                        <>
                            {this.renderDetail('Team', ticket.assignedTeam?.name ?? 'None')}
                            {this.renderDetail(
                                'Assignee',
                                ticket.assignedAccount ? personName(ticket.assignedAccount) : 'Nobody'
                            )}
                        </>
                    )}
                    {this.renderDetail('Created', formatTime(ticket.createdOn))}
                    {this.renderDetail('Last activity', formatTime(ticket.updatedOn))}
                </div>
            </aside>
        );
    }
}
