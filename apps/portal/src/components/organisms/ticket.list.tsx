// NPM Modules
import {
    Alert,
    Button,
    Chip,
    Form,
    Input,
    Link,
    Select,
    SelectItem,
    Table,
    TableBody,
    TableCell,
    TableColumn,
    TableHeader,
    TableRow
} from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import { activeStatusFilter, myDepartmentsFilter } from '@mayday-command/utils/constants/ticket.constants';
import DepartmentDTO from '@mayday-command/utils/dtos/Department.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import TagDTO from '@mayday-command/utils/dtos/Tag.dto';
import TicketDTO from '@mayday-command/utils/dtos/Ticket.dto';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import { hasAnyRole } from 'utils/access/hasRole';
import AccountContext from 'utils/context/account.context';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { priorityDetails, statusDetails, typeDetails } from 'utils/helpers/ticket-labels';

/** What the list is narrowed by. An empty string means no filter. */
interface Filters {
    assignee: string;
    departmentID: string;
    organizationID: string;
    priority: string;
    search: string;
    status: string;
    tagID: string;
    type: string;
}

/** Which tickets the list starts with: `all` of the ones the account may see, the active tickets of the
 * `department`s the account belongs to, or the active tickets assigned to the account (`mine`). */
export type TicketListView = 'all' | 'department' | 'mine';

export interface TicketListProps {
    /** Defaults to `all`. */
    view?: TicketListView;
}

/** The filters as typed, the ones last searched with, the page of tickets, and the request's state. */
interface ListState {
    applied: Filters;
    departmentList: DepartmentDTO[];
    /** Whether the department list has loaded, so an empty one can be told apart from one not yet answered. */
    departmentsLoaded: boolean;
    errorMessage: string;
    filters: Filters;
    isLoading: boolean;
    limit: number;
    organizationList: OrganizationDTO[];
    page: number;
    tagList: TagDTO[];
    tickets: TicketDTO[];
    total: number;
}

/** Choosing this clears a filter; HeroUI's own `'all'` key means something else. */
const anyKey = 'any';

const assigneeOptions = [
    { key: 'mine', label: 'Assigned to me' },
    { key: 'unassigned', label: 'Unassigned' }
];

const emptyFilters: Filters = {
    assignee: '',
    departmentID: '',
    organizationID: '',
    priority: '',
    search: '',
    status: '',
    tagID: '',
    type: ''
};

const pageLimit = 25;

/** What each view is called, and the filters it starts with. A view with a `staffNotice` is for staff only: anyone
 * else sees the notice instead of the list. */
const viewDetails: Record<TicketListView, { filters: Filters; staffNotice?: string; title: string }> = {
    all: { filters: emptyFilters, title: 'Tickets' },
    department: {
        filters: { ...emptyFilters, departmentID: myDepartmentsFilter, status: activeStatusFilter },
        staffNotice: 'Department tickets are for the staff who work them.',
        title: 'Department Tickets'
    },
    mine: {
        filters: { ...emptyFilters, assignee: 'mine', status: activeStatusFilter },
        staffNotice: 'Tickets are assigned to the staff who work them.',
        title: 'My Tickets'
    }
};

/** The person's name, or a dash when there is nobody. */
function personName(person?: { firstName?: string; lastName?: string } | null): string {
    return person ? `${person.firstName} ${person.lastName}` : '—';
}

/** The tickets the signed-in account may see, with filters and paging. Platform staff can also filter by
 * organization, assignee and tag. The `department` view starts with the active tickets of the account's
 * departments, and the `mine` view with the active tickets assigned to the account, without the assignee
 * filter and column. Must render inside the portal template, which provides the account. */
export default class TicketList extends React.Component<TicketListProps, ListState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: TicketListProps) {
        super(props);

        const { filters } = viewDetails[props.view ?? 'all'];

        this.state = {
            applied: filters,
            departmentList: [],
            departmentsLoaded: false,
            errorMessage: '',
            filters,
            isLoading: true,
            limit: pageLimit,
            organizationList: [],
            page: 1,
            tagList: [],
            tickets: [],
            total: 0
        };
        this.handleReset = this.handleReset.bind(this);
        this.handleSearchSubmit = this.handleSearchSubmit.bind(this);
    }

    componentDidMount(): void {
        if (this.isStaffViewBlocked) {
            return;
        }

        this.onLoadTickets(1, this.state.applied);

        if (this.isStaff) {
            this.onLoadOrganizations();
            this.onLoadTags();

            if (this.props.view === 'department') {
                this.onLoadDepartments();
            }
        }
    }

    private get isStaff(): boolean {
        return hasAnyRole(this.context, platformRoles);
    }

    /** Whether a staff-only view was opened by someone who isn't staff: a customer. */
    private get isStaffViewBlocked(): boolean {
        return viewDetails[this.props.view ?? 'all'].staffNotice !== undefined && !this.isStaff;
    }

    /** Puts every filter back to what the view starts with, and searches again. */
    private handleReset() {
        const { filters } = viewDetails[this.props.view ?? 'all'];

        this.setState({ filters });
        this.onLoadTickets(1, filters);
    }

    private handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        this.onLoadTickets(1, this.state.filters);
    }

    /** Loads the departments the signed-in account belongs to, for the department filter. */
    private async onLoadDepartments() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department/mine`,
            withCredentials: true
        })
            .then((res) => this.setState({ departmentList: res.data.data, departmentsLoaded: true }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    private async onLoadOrganizations() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization`,
            withCredentials: true
        })
            .then((res) => this.setState({ organizationList: res.data.data }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    /** Loads the tags staff can filter by. */
    private async onLoadTags() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/tag`,
            withCredentials: true
        })
            .then((res) => this.setState({ tagList: res.data.data }))
            .catch((error) => console.log('Error Received:\n', error));
    }

    /** Loads `page` of the tickets matching `filters`, which become the filters paging continues with. */
    private async onLoadTickets(page: number, filters: Filters) {
        this.setState({ applied: filters, errorMessage: '', isLoading: true });

        return await axios({
            method: 'get',
            params: {
                assignee: filters.assignee || undefined,
                departmentID: filters.departmentID || undefined,
                limit: this.state.limit,
                organizationID: filters.organizationID || undefined,
                page,
                priority: filters.priority || undefined,
                search: filters.search.trim() || undefined,
                status: filters.status || undefined,
                tagID: filters.tagID || undefined,
                type: filters.type || undefined
            },
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({
                    isLoading: false,
                    page: res.data.data.page,
                    tickets: res.data.data.data,
                    total: res.data.data.total
                });
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    /** The cells of one ticket's row, in the order of the table's columns. */
    private renderCells(ticket: TicketDTO) {
        return [
            <TableCell key='number'>{ticket.number}</TableCell>,
            <TableCell className='font-bold' key='subject'>
                <Link className='font-bold text-black underline' href={`/ticket/${ticket.id}`}>
                    {ticket.subject}
                </Link>
            </TableCell>,
            <TableCell key='status'>
                {ticket.status && (
                    <Chip color={statusDetails[ticket.status].color} variant='solid'>
                        {statusDetails[ticket.status].label}
                    </Chip>
                )}
            </TableCell>,
            <TableCell key='priority'>
                {ticket.priority && (
                    <Chip color={priorityDetails[ticket.priority].color} variant='flat'>
                        {priorityDetails[ticket.priority].label}
                    </Chip>
                )}
            </TableCell>,
            <TableCell key='organization'>{ticket.organization?.name}</TableCell>,
            ...(this.props.view === 'department'
                ? [<TableCell key='department'>{ticket.assignedDepartment?.name ?? '—'}</TableCell>]
                : []),
            <TableCell key='requester'>{personName(ticket.requester)}</TableCell>,
            ...(this.props.view === 'mine'
                ? []
                : [<TableCell key='assignee'>{personName(ticket.assignedAccount)}</TableCell>]),
            <TableCell key='lastActivity'>
                {ticket.updatedOn && new Date(ticket.updatedOn).toLocaleDateString('en-US')}
            </TableCell>
        ];
    }

    /** A select for `field` offering `options`. Unless `canClear` is false, it also offers a choice that clears the
     * field. */
    private renderFilter(
        field: keyof Filters,
        label: string,
        options: { key: string; label: string }[],
        canClear = true
    ) {
        return (
            <Select
                classNames={{ label: 'font-bold text-md text-white!' }}
                disallowEmptySelection={!canClear}
                label={label}
                labelPlacement='outside'
                popoverProps={{ dialogProps: { 'aria-label': label } }}
                onSelectionChange={(keys) => {
                    const selected = keys === 'all' ? undefined : String(Array.from(keys)[0]);
                    const option = options.find((candidate) => candidate.key === selected);

                    this.setState((state) => ({ filters: { ...state.filters, [field]: option?.key ?? '' } }));
                }}
                placeholder='Any'
                selectedKeys={this.state.filters[field] ? [this.state.filters[field]] : []}
            >
                {(canClear ? [{ key: anyKey, label: 'Any' }, ...options] : options).map((option) => (
                    <SelectItem key={option.key}>{option.label}</SelectItem>
                ))}
            </Select>
        );
    }

    render() {
        if (this.isStaffViewBlocked) {
            const { staffNotice, title } = viewDetails[this.props.view ?? 'all'];

            return (
                <div className='page-content'>
                    <div className='border-b-4 border-safetyYellow mb-6 pb-2'>
                        <h1 className='font-bold text-3xl text-black'>{title}</h1>
                    </div>
                    <p>
                        {staffNotice} You can find your own tickets under{' '}
                        <Link className='font-bold text-black underline' href='/ticket'>
                            Tickets
                        </Link>
                        .
                    </p>
                </div>
            );
        }

        const {
            departmentList,
            departmentsLoaded,
            errorMessage,
            filters,
            isLoading,
            limit,
            organizationList,
            page,
            tagList,
            tickets,
            total
        } = this.state;
        const lastPage = Math.max(1, Math.ceil(total / limit));
        const isInNoDepartment =
            this.props.view === 'department' &&
            departmentsLoaded &&
            departmentList.length === 0 &&
            filters.departmentID === myDepartmentsFilter;
        const columnList = [
            '#',
            'Subject',
            'Status',
            'Priority',
            'Organization',
            ...(this.props.view === 'department' ? ['Department'] : []),
            'Requester',
            ...(this.props.view === 'mine' ? [] : ['Assignee']),
            'Last activity'
        ];

        return (
            <div className='page-content'>
                <div className='border-b-4 border-safetyYellow flex flex-wrap gap-2 items-center justify-between mb-6 pb-2'>
                    <h1 className='font-bold text-3xl text-black'>{viewDetails[this.props.view ?? 'all'].title}</h1>
                    <Link
                        className='bg-safetyYellow font-bold px-4 py-2 rounded-lg text-black uppercase'
                        href='/ticket/create'
                    >
                        Create Ticket
                    </Link>
                </div>

                <div className='flex flex-col gap-8 lg:flex-row lg:items-start'>
                    <div className='flex-1 min-w-0'>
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

                        {isLoading && <p>Loading tickets...</p>}

                        {!isLoading && !errorMessage && tickets.length === 0 && (
                            <p>
                                {isInNoDepartment
                                    ? "You aren't in any department yet. Ask an administrator to add you to one."
                                    : 'No tickets match that search.'}
                            </p>
                        )}

                        {!isLoading && tickets.length > 0 && (
                            <Table
                                aria-label='Tickets'
                                classNames={{ th: 'bg-black font-bold text-safetyYellow text-sm' }}
                            >
                                <TableHeader>
                                    {columnList.map((column) => (
                                        <TableColumn key={column}>{column}</TableColumn>
                                    ))}
                                </TableHeader>
                                <TableBody>
                                    {tickets.map((ticket) => (
                                        <TableRow key={ticket.id}>{this.renderCells(ticket)}</TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}

                        {!isLoading && total > limit && (
                            <div className='flex gap-4 items-center justify-end mt-6'>
                                <p className='font-bold text-black text-sm'>
                                    Page {page} of {lastPage}
                                </p>
                                <Button
                                    className='bg-safetyYellow font-bold text-black'
                                    isDisabled={page <= 1}
                                    onPress={() => this.onLoadTickets(page - 1, this.state.applied)}
                                >
                                    Previous
                                </Button>
                                <Button
                                    className='bg-safetyYellow font-bold text-black'
                                    isDisabled={page >= lastPage}
                                    onPress={() => this.onLoadTickets(page + 1, this.state.applied)}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </div>
                    <aside aria-label='Search tickets' className='lg:w-1/4 w-full'>
                        <Form
                            aria-label='Find tickets'
                            className='bg-black flex flex-col gap-6 p-6 rounded-2xl w-full'
                            onSubmit={this.handleSearchSubmit}
                        >
                            <Input
                                classNames={{ label: 'font-bold text-md text-white!' }}
                                label='Search'
                                labelPlacement='outside'
                                onValueChange={(value) =>
                                    this.setState((state) => ({ filters: { ...state.filters, search: value } }))
                                }
                                placeholder='Subject or number'
                                value={filters.search}
                            />
                            {this.renderFilter('status', 'Status', [
                                { key: activeStatusFilter, label: 'Active' },
                                ...Object.values(TicketStatus).map((status) => ({
                                    key: status,
                                    label: statusDetails[status].label
                                }))
                            ])}
                            {this.renderFilter(
                                'priority',
                                'Priority',
                                Object.values(TicketPriority).map((priority) => ({
                                    key: priority,
                                    label: priorityDetails[priority].label
                                }))
                            )}
                            {this.renderFilter(
                                'type',
                                'Type',
                                Object.values(TicketType).map((type) => ({
                                    key: type,
                                    label: typeDetails[type].label
                                }))
                            )}
                            {this.isStaff &&
                                this.renderFilter(
                                    'organizationID',
                                    'Organization',
                                    organizationList.map((organization) => ({
                                        key: String(organization.id),
                                        label: String(organization.name)
                                    }))
                                )}
                            {this.isStaff &&
                                this.props.view === 'department' &&
                                this.renderFilter(
                                    'departmentID',
                                    'Department',
                                    [
                                        { key: myDepartmentsFilter, label: 'All my departments' },
                                        ...departmentList.map((department) => ({
                                            key: String(department.id),
                                            label: String(department.name)
                                        }))
                                    ],
                                    false
                                )}
                            {this.isStaff &&
                                this.props.view !== 'mine' &&
                                this.renderFilter('assignee', 'Assignee', assigneeOptions)}
                            {this.isStaff &&
                                this.renderFilter(
                                    'tagID',
                                    'Tag',
                                    tagList.map((tag) => ({ key: String(tag.id), label: String(tag.label) }))
                                )}
                            <Button className='bg-safetyYellow font-bold text-black uppercase w-full' type='submit'>
                                Search
                            </Button>
                            <Button
                                className='bg-white font-bold text-black uppercase w-full'
                                onPress={this.handleReset}
                                type='button'
                            >
                                Reset
                            </Button>
                        </Form>
                    </aside>
                </div>
            </div>
        );
    }
}
