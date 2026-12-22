/** How an account came to join an organization, as stored in the audit history. The value is stored in the event's
 * metadata, so never change one that has been released. */
enum AuditGrantSource {
    /** The account accepted an invitation. */
    Invitation = 'invitation',
    /** The account created the organization. */
    OrganizationCreation = 'organization-creation'
}
export default AuditGrantSource;
