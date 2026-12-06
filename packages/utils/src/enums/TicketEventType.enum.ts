/** What changed in a {@link TicketEvent}. Replies aren't events; they're `TicketMessage`s. */
enum TicketEventType {
    /** The assigned account changed. Values are account IDs. */
    AccountChanged = 'account-changed',
    /** The ticket was created. No values. */
    Created = 'created',
    /** The ticket's department was retired while the ticket was still active, so the department was cleared.
     * `fromValue` is the department's ID. */
    DepartmentArchived = 'department-archived',
    /** The assigned department changed. Values are department IDs. */
    DepartmentChanged = 'department-changed',
    /** The priority changed. Values are `TicketPriority` values. */
    PriorityChanged = 'priority-changed',
    /** The status changed. Values are `TicketStatus` values. */
    StatusChanged = 'status-changed',
    /** A tag was added. `toValue` is the tag's slug. */
    TagAdded = 'tag-added',
    /** A tag was removed. `fromValue` is the tag's slug. */
    TagRemoved = 'tag-removed',
    /** The type changed. Values are `TicketType` values. */
    TypeChanged = 'type-changed'
}
export default TicketEventType;
