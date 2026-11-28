// Custom Modules
import TicketStatus from '../enums/TicketStatus.enum';

/** Statuses of a finished ticket. Finished tickets keep their department and assignee as history; moving a ticket out
 * of one of these reopens it. Every other status counts as active. */
const finishedTicketStatuses: TicketStatus[] = [TicketStatus.Closed, TicketStatus.Locked];
export default finishedTicketStatuses;
