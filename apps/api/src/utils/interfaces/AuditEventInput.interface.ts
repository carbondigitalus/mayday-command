// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AuditEventType from 'src/utils/enums/AuditEventType.enum';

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
type AuditEventInput = OrganizationMembershipRemovedEvent;

export default AuditEventInput;
