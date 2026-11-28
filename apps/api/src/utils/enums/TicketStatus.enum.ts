/** Where a {@link Ticket} is in its workflow. Customers can only close and reopen their own tickets; every other change
 * is made by platform staff or by the hourly timer sweep. */
enum TicketStatus {
    /** Can't move forward because of something outside the ticket. */
    Blocked = 'blocked',
    /** Done. The customer can still reopen it, until it locks. */
    Closed = 'closed',
    /** Closed for good: customers can't reopen it or reply. Set by the timer sweep some time after closing. */
    Locked = 'locked',
    /** New, or waiting on an agent. */
    Open = 'open',
    /** Waiting on the customer. A customer reply moves it back to open. */
    Pending = 'pending',
    /** The agent considers it done. A customer reply reopens it. */
    Resolved = 'resolved',
    /** A fix is being tested. */
    Testing = 'testing'
}
export default TicketStatus;
