/** A ticket tag as the API returns it: a staff-only label for filtering tickets. */
export default class TicketTag {
    id?: string;
    /** Display text, such as `Needs parts`. */
    label?: string;
    /** Short unique identifier, such as `needs-parts`. Ticket history records it. */
    slug?: string;
    createdOn?: Date;
    updatedOn?: Date;
    /** How many tickets have the ticket tag. */
    ticketCount?: number;
}
