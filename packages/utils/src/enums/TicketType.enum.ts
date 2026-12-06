/** What kind of request a ticket is. */
enum TicketType {
    Bug = 'bug',
    FeatureRequest = 'feature-request',
    /** The default, when the requester didn't pick a type in the app or by email. */
    General = 'general',
    Incident = 'incident',
    Question = 'question',
    WorkRequest = 'work-request'
}
export default TicketType;
