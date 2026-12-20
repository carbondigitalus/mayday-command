/** What changed in a {@link TicketEvent}. Replies aren't events; they're `TicketMessage`s. */
enum TicketEventType {
    /** The assigned account changed. Values are account IDs. */
    AccountChanged = 'account-changed',
    /** The ticket was created. No values. */
    Created = 'created',
    /** The priority changed. Values are `TicketPriority` values. */
    PriorityChanged = 'priority-changed',
    /** The status changed. Values are `TicketStatus` values. */
    StatusChanged = 'status-changed',
    /** A ticket tag was added. `toValue` is the ticket tag's slug. */
    TicketTagAdded = 'ticket-tag-added',
    /** A ticket tag was removed. `fromValue` is the ticket tag's slug. */
    TicketTagRemoved = 'ticket-tag-removed',
    /** The ticket's team was retired while the ticket was still active, so the team was cleared.
     * `fromValue` is the team's ID. */
    TeamArchived = 'team-archived',
    /** The assigned team changed. Values are team IDs. */
    TeamChanged = 'team-changed',
    /** The type changed. Values are `TicketType` values. */
    TypeChanged = 'type-changed'
}
export default TicketEventType;
