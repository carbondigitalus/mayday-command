// Shared Modules
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

/** The status changes the hourly timer sweep makes on its own, each once a ticket has sat in `fromStatus` for
 * `afterDays` days, counted from its `statusChangedOn`. Lock runs last, so a ticket the sweep has just closed isn't
 * locked in the same run. Fixed here for now; they become admin settings later. */
const ticketTimers: { afterDays: number; fromStatus: TicketStatus; toStatus: TicketStatus }[] = [
    { afterDays: 7, fromStatus: TicketStatus.Resolved, toStatus: TicketStatus.Closed },
    { afterDays: 7, fromStatus: TicketStatus.Pending, toStatus: TicketStatus.Closed },
    { afterDays: 30, fromStatus: TicketStatus.Closed, toStatus: TicketStatus.Locked }
];
export default ticketTimers;
