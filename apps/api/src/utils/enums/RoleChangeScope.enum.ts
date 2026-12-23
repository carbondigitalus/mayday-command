/** Where a changed role applies, as stored in the audit history. The value is stored in the event's metadata, so never
 * change one that has been released. */
enum RoleChangeScope {
    /** The role an account holds in one organization. */
    Organization = 'organization',
    /** The role an account holds on the platform, or none. */
    Platform = 'platform'
}
export default RoleChangeScope;
