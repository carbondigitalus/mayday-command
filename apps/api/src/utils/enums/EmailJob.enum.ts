/** Every transactional email the API sends, as the job name on the `email` queue. {@link EmailJobPayloads} gives each
 * one's data. */
enum EmailJob {
    /** An invitation to join, with its accept link. */
    Invitation = 'invitation',
    /** A sign-in code for two-factor sign-in. */
    MFACode = 'mfa-code',
    /** Confirms the account's password was changed. */
    PasswordChanged = 'password-changed',
    /** A link to set a new password after "forgot password". */
    PasswordReset = 'password-reset',
    /** Tells a ticket's requester that the ticket was opened, with its number and a link to it. */
    TicketReceived = 'ticket-received',
    /** Tells a ticket's requester that staff replied, with a link to the ticket. */
    TicketReply = 'ticket-reply',
    /** Tells a ticket's assignee that there is something to act on: a new assignment, a customer reply or a new ticket.
     * `TicketAlertReason` says which. */
    TicketStaffAlert = 'ticket-staff-alert',
    /** Tells a ticket's requester that it was resolved or closed, by staff or by the timer sweep. */
    TicketStatus = 'ticket-status',
    /** A code and link to verify the account's email address. */
    Verification = 'verification',
    /** Sent once the email address is verified. */
    Welcome = 'welcome'
}
export default EmailJob;
