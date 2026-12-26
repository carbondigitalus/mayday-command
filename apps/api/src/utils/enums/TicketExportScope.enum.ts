/** How much of an organization's tickets an export covered. The value is stored in the audit event's metadata, so
 * never change one that has been released. */
enum TicketExportScope {
    /** A filtered or searched subset of the organization's tickets. */
    Filtered = 'filtered',
    /** All of the organization's tickets. */
    Organization = 'organization',
    /** One ticket. */
    Ticket = 'ticket'
}
export default TicketExportScope;
