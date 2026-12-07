/** Why a ticket's assignee is being alerted by email. */
enum TicketAlertReason {
    /** Someone assigned the ticket to them. */
    Assigned = 'assigned',
    /** The requester replied on a ticket assigned to them. */
    CustomerReply = 'customer-reply',
    /** A ticket was opened already assigned to them. */
    NewTicket = 'new-ticket'
}
export default TicketAlertReason;
