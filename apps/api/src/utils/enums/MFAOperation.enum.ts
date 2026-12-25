/** What a change to an account's multi-factor authentication did. The value is stored in the audit event's metadata,
 * so never change one that has been released. */
enum MFAOperation {
    /** An administrator cleared the account's 2FA, so it has to be set up or passed again. */
    AdministrativeReset = 'administrative-reset',
    /** The account enrolled a factor. */
    Enrolled = 'enrolled',
    /** A factor was removed from the account. */
    Removed = 'removed',
    /** The account changed its 2FA settings. */
    SettingsChanged = 'settings-changed'
}
export default MFAOperation;
