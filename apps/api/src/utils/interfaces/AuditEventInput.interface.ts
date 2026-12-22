// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';

/** An account was given access to an organization. */
export interface OrganizationMembershipGrantedEvent {
    type: AuditEventType.OrganizationMembershipGranted;
    /** The account whose action granted the access. */
    actorId: string;
    /** The account that gained access. */
    affectedAccountId: string;
    /** The organization it gained access to. */
    organizationId: string;
    metadata: {
        /** The invitation that was accepted. Present for an invitation, and absent for any other source. */
        invitationId?: string;
        /** The role it was given there. */
        role: AccountRole;
        /** Where the grant came from. */
        source: AuditGrantSource;
    };
}

/** An account was removed from an organization. */
export interface OrganizationMembershipRemovedEvent {
    type: AuditEventType.OrganizationMembershipRemoved;
    /** The account that removed the member. */
    actorId: string;
    /** The account that was removed. */
    affectedAccountId: string;
    /** The organization it was removed from. */
    organizationId: string;
    metadata: {
        /** The role the account held there. */
        role: AccountRole;
    };
}

/** An event to record, told apart by its `type`. Each new type is added here, with its own required IDs and
 * metadata. */
type AuditEventInput = OrganizationMembershipGrantedEvent | OrganizationMembershipRemovedEvent;

export default AuditEventInput;
