// NPM Modules
import { IsUUID } from 'class-validator';

/** The metadata of `ticket.deletion.completed`. Every field an event may carry is declared here, and nothing else is
 * stored, so no ticket subject, message, requester or attachment can end up in the history. */
export default class TicketDeletionCompletedMetadata {
    /** The ticket that was deleted. The history keeps no link to the ticket, so this ID outlasts it. */
    @IsUUID()
    ticketId: string;
}
