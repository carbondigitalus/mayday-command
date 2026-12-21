/** What an audit event records. The value is stored in the event's `type` column, so never change one that has been
 * released. */
enum AuditEventType {
    /** An account was removed from an organization. */
    OrganizationMembershipRemoved = 'organization.membership.removed'
}
export default AuditEventType;
