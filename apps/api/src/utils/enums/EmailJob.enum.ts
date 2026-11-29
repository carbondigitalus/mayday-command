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
    /** A code and link to verify the account's email address. */
    Verification = 'verification',
    /** Sent once the email address is verified. */
    Welcome = 'welcome'
}
export default EmailJob;
