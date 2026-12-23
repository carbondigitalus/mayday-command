/** What kind of activation an account went through, as stored in the audit history. The value is stored in the
 * event's metadata, so never change one that has been released. */
enum AccountActivationType {
    /** A deactivated account was turned back on. */
    Reactivation = 'reactivation'
}
export default AccountActivationType;
