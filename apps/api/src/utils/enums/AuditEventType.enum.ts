/** What an audit event records. The value is stored in the event's `type` column, so never change one that has been
 * released. */
enum AuditEventType {
    /** An account was turned on. */
    AccountActivated = 'account.activated',
    /** An account's primary sign-in address changed. */
    AccountEmailChanged = 'account.email.changed',
    /** An account's multi-factor authentication was enrolled, changed, removed or reset. */
    AccountMFAChanged = 'account.mfa.changed',
    /** A signed-in account changed its own password. */
    AccountPasswordChanged = 'account.password.changed',
    /** An account set a new password through the emailed reset link. */
    AccountPasswordReset = 'account.password.reset',
    /** An account's role changed, in one organization or on the platform. */
    AccountRoleChanged = 'account.role.changed',
    /** An account was deactivated, so it can no longer sign in. */
    AccountDeactivated = 'account.deactivated',
    /** An invitation to an organization was accepted. */
    OrganizationInvitationAccepted = 'organization.invitation.accepted',
    /** An invitation to an organization was revoked before it was accepted. */
    OrganizationInvitationRevoked = 'organization.invitation.revoked',
    /** An invitation to an organization was sent. */
    OrganizationInvitationSent = 'organization.invitation.sent',
    /** An account was given access to an organization. */
    OrganizationMembershipGranted = 'organization.membership.granted',
    /** An account was removed from an organization. */
    OrganizationMembershipRemoved = 'organization.membership.removed',
    /** A ticket was permanently deleted. */
    TicketDeletionCompleted = 'ticket.deletion.completed',
    /** An export of an organization's tickets finished. */
    TicketExportCompleted = 'ticket.export.completed'
}
export default AuditEventType;
