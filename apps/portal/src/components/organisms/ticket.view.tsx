// NPM Modules
import { Alert, Chip, Link, Tab } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import TicketDTO from '@mayday-command/utils/dtos/Ticket.dto';
import TicketEventDTO from '@mayday-command/utils/dtos/TicketEvent.dto';
import TicketMessageDTO from '@mayday-command/utils/dtos/TicketMessage.dto';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import AttachmentLink from 'components/atoms/attachment-link.atom';
import Markdown from 'components/atoms/markdown.atom';
import TicketDetailsForm from 'components/molecules/forms/ticket/details.molecule';
import TicketReplyForm from 'components/molecules/forms/ticket/reply.molecule';
import TicketAttachments from 'components/molecules/ticket-attachments.molecule';
import URLTabs from 'components/molecules/url-tabs.molecule';
import { isReadOnlyOrganization } from 'utils/access/isReadOnlyOrganization';
import AccountContext from 'utils/context/account.context';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { describeEvent, personName } from 'utils/helpers/ticket-events';
import { formatSize, formatTime } from 'utils/helpers/ticket-format';

/** The ID of the ticket to show, and the tab the address names. Both are empty until the page's router knows the
 * address, and the tab is empty when the address names none, which shows Details. */
interface ViewProps {
    tab?: string;
    ticketID: string;
}

/** The ticket, and the request's loading and error state. */
interface ViewState {
    errorMessage: string;
    isLoading: boolean;
    ticket: TicketDTO | null;
}

/** One entry of the conversation: a reply or a change, with the time it happened. */
type TimelineEntry =
    | { event: TicketEventDTO; kind: 'event'; time: number }
    | { kind: 'message'; message: TicketMessageDTO; time: number };

/** One ticket: its replies and changes in time order, a reply box, and a panel of its details. The reply box is left out
 * for a locked ticket, and for a customer whose organization is deactivated. Must render inside the portal template,
 * which provides the account. */
export default class TicketView extends React.Component<ViewProps, ViewState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: ViewProps) {
        super(props);

        this.state = { errorMessage: '', isLoading: true, ticket: null };
        this.onLoadTicket = this.onLoadTicket.bind(this);
    }

    componentDidMount(): void {
        this.onLoadTicket();
    }

    /** On a hard load Next fills in the address only after hydration, so the ID can arrive after mounting. */
    componentDidUpdate(previousProps: ViewProps): void {
        if (previousProps.ticketID !== this.props.ticketID) {
            this.onLoadTicket();
        }
    }

    /** Whether the address names the Attachments tab. Any other tab, or none, shows Details. */
    private get isAttachmentsTab(): boolean {
        return this.props.tab === 'attachments';
    }

    /** How many files the conversation holds. */
    private get attachmentCount(): number {
        return (this.state.ticket?.messageList ?? []).reduce(
            (count, message) => count + (message.attachmentList?.length ?? 0),
            0
        );
    }

    /** The replies and changes together, oldest first. Creation is left out: the first message already says who wrote
     * it and when. */
    private get timeline(): TimelineEntry[] {
        const { ticket } = this.state;

        return [
            ...(ticket?.messageList ?? []).map((message): TimelineEntry => ({
                kind: 'message',
                message,
                time: new Date(message.createdOn ?? 0).getTime()
            })),
            ...(ticket?.eventList ?? [])
                .filter((event) => event.type !== TicketEventType.Created)
                .map((event): TimelineEntry => ({
                    event,
                    kind: 'event',
                    time: new Date(event.createdOn ?? 0).getTime()
                }))
        ].sort((first, second) => first.time - second.time);
    }

    private async onLoadTicket() {
        if (!this.props.ticketID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket/${this.props.ticketID}`,
            withCredentials: true
        })
            .then((res) => this.setState({ errorMessage: '', isLoading: false, ticket: res.data.data }))
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    private renderEntry(entry: TimelineEntry) {
        if (entry.kind === 'event') {
            return (
                <li className='text-default-500 text-sm' key={`event-${entry.event.id}`}>
                    {describeEvent(entry.event)} · {formatTime(entry.event.createdOn)}
                </li>
            );
        }

        const { message } = entry;

        return (
            <li
                className={`border-2 p-4 rounded-lg ${message.isInternal ? 'bg-safetyYellow/20 border-safetyYellow' : 'border-greenDarkest/20'}`}
                key={`message-${message.id}`}
            >
                <p className='flex flex-wrap gap-2 items-center mb-2 text-sm'>
                    <span className='font-bold text-black'>{personName(message.author)}</span>
                    <span className='text-default-500'>{formatTime(message.createdOn)}</span>
                    {message.isInternal && (
                        <Chip classNames={{ content: 'text-warning-800' }} color='warning' size='sm' variant='flat'>
                            Internal note
                        </Chip>
                    )}
                </p>
                <Markdown>{message.body ?? ''}</Markdown>
                {!!message.attachmentList?.length && (
                    <div className='border-t-2 border-black/10 mt-4 pt-3'>
                        <p className='font-bold text-black text-sm'>
                            {message.attachmentList.length === 1
                                ? '1 attachment'
                                : `${message.attachmentList.length} attachments`}
                        </p>
                        <ul aria-label='Attachments' className='flex flex-col gap-2 mt-2'>
                            {message.attachmentList.map((asset) => (
                                <li key={asset.id}>
                                    <AttachmentLink asset={asset} />{' '}
                                    <span className='text-default-500 text-sm'>({formatSize(asset.size)})</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </li>
        );
    }

    /** The reply box, or why there is none. */
    private renderReply(ticket: TicketDTO) {
        if (ticket.status === TicketStatus.Locked) {
            return <p className='font-bold text-black'>This ticket is locked, so it can no longer be replied to.</p>;
        }

        if (isReadOnlyOrganization(this.context, ticket.organization)) {
            return (
                <p className='font-bold text-black'>This organization is deactivated, so this ticket is read only.</p>
            );
        }

        return <TicketReplyForm onSent={this.onLoadTicket} ticketID={String(ticket.id)} />;
    }

    render() {
        const { errorMessage, isLoading, ticket } = this.state;

        return (
            <div className='mb-10 mt-2 page-gutter'>
                <Link className='font-bold inline-block mb-2 text-black' href='/ticket'>
                    ← Tickets
                </Link>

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

                {isLoading && <p>Loading ticket...</p>}

                {ticket && (
                    <>
                        <div className='border-b-4 border-safetyYellow flex flex-wrap gap-x-4 items-end justify-between mb-6'>
                            <h2 className='font-bold pb-2 text-3xl text-black'>
                                #{ticket.number} {ticket.subject}
                            </h2>
                            <URLTabs aria-label='Ticket sections' classNames={{ base: 'pb-2' }}>
                                <Tab key='details' title='Details' />
                                <Tab key='attachments' title={`Attachments (${this.attachmentCount})`} />
                            </URLTabs>
                        </div>
                        <div className='flex flex-col gap-8 lg:flex-row lg:items-start'>
                            <div className='flex-1 min-w-0'>
                                {/** Both panels stay mounted, so switching tabs keeps a reply that is being written. */}
                                <section aria-label='Details' hidden={this.isAttachmentsTab}>
                                    <ol aria-label='Conversation' className='flex flex-col gap-4 mb-8'>
                                        {this.timeline.map((entry) => this.renderEntry(entry))}
                                    </ol>
                                    {this.renderReply(ticket)}
                                </section>
                                <section aria-label='Attachments' hidden={!this.isAttachmentsTab}>
                                    <TicketAttachments messageList={ticket.messageList ?? []} />
                                </section>
                            </div>
                            <TicketDetailsForm onSaved={(saved) => this.setState({ ticket: saved })} ticket={ticket} />
                        </div>
                    </>
                )}
            </div>
        );
    }
}
