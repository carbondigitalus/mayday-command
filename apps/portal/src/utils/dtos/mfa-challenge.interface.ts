// Shared Modules
import MFAMethod from '@mayday-command/utils/enums/MFAMethod.enum';

/** What `POST /account/login` returns, in place of a session, when the user
 * must pass a second factor first. */
export default interface MFAChallengeDTO {
    /** Where the code was sent, masked for display. */
    destination: string;
    method: MFAMethod;
    mfaRequired: true;
    /** Identifies the pending challenge to `/mfa/verify` and `/mfa/resend`. */
    mfaToken: string;
    /** ISO timestamp the next resend unlocks. */
    resendAvailableAt: string;
}
