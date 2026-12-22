// Custom Modules
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';

/** What the audit history records about a membership being granted: who acted, and where the grant came from. */
export default interface AccountGrant {
    /** The account whose action grants the access. */
    actorID: string;
    /** The invitation that was accepted. Given for an invitation, and for nothing else. */
    invitationID?: string;
    /** Where the grant came from. */
    source: AuditGrantSource;
}
