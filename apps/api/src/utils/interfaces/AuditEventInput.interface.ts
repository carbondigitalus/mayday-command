// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import MFAMethod from '@mayday-command/utils/enums/MFAMethod.enum';

// Custom Modules
import AccountActivationType from 'src/utils/enums/AccountActivationType.enum';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';
import MFAOperation from 'src/utils/enums/MFAOperation.enum';
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';
import TicketExportScope from 'src/utils/enums/TicketExportScope.enum';

/** An account was activated. It belongs to no organization. */
export interface AccountActivatedEvent {
    type: AuditEventType.AccountActivated;
    /** The account that activated it. */
    actorId: string;
    /** The account that was activated. */
    affectedAccountId: string;
    organizationId?: never;
    metadata: {
        /** What kind of activation it was. */
        activationType: AccountActivationType;
    };
}

/** An account's primary sign-in address changed. It belongs to no organization, and stores no personal data: neither
 * the old nor the new address, and no verification token or code. */
export interface AccountEmailChangedEvent {
    type: AuditEventType.AccountEmailChanged;
    /** The account that initiated the change: the account itself, or an administrator if one is ever allowed to. */
    actorId: string;
    /** The account whose address changed. */
    affectedAccountId: string;
    organizationId?: never;
    metadata: Record<string, never>;
}

/** An account's multi-factor authentication was enrolled, changed, removed or reset. It belongs to no organization,
 * and stores the operation and factor only: no verification code, recovery credential or factor secret. */
export interface AccountMFAChangedEvent {
    type: AuditEventType.AccountMFAChanged;
    /** The account that made the change: the account itself for its own enrollment or settings, or the
     * administrator for a reset. */
    actorId: string;
    /** The account whose 2FA changed. */
    affectedAccountId: string;
    organizationId?: never;
    metadata: {
        /** The factor the operation concerns, absent when it concerns all of the account's 2FA. */
        method?: MFAMethod;
        /** What was done. */
        operation: MFAOperation;
    };
}

/** A signed-in account changed its own password. It belongs to no organization and stores no details: no password or
 * hash. */
export interface AccountPasswordChangedEvent {
    type: AuditEventType.AccountPasswordChanged;
    /** The account that changed its password, from its session. */
    actorId: string;
    /** The same account, since the change was to its own password. */
    affectedAccountId: string;
    organizationId?: never;
    metadata: Record<string, never>;
}

/** An account set a new password through the emailed reset link, which only the account's own inbox can complete, so
 * it is both the actor and the affected account. It belongs to no organization and stores no details: no token,
 * password or hash. */
export interface AccountPasswordResetEvent {
    type: AuditEventType.AccountPasswordReset;
    /** The account that completed the reset. */
    actorId: string;
    /** The same account, since the reset changed its own password. */
    affectedAccountId: string;
    organizationId?: never;
    metadata: Record<string, never>;
}

/** An account's role in one organization changed. */
export interface OrganizationRoleChangedEvent {
    type: AuditEventType.AccountRoleChanged;
    /** The account that changed the role. */
    actorId: string;
    /** The account whose role changed. */
    affectedAccountId: string;
    /** The organization the role is held in. */
    organizationId: string;
    metadata: {
        newRole: AccountRole;
        previousRole: AccountRole;
        scope: RoleChangeScope.Organization;
    };
}

/** An account's platform role changed. It belongs to no organization, and either role is null for an account with
 * none. */
export interface PlatformRoleChangedEvent {
    type: AuditEventType.AccountRoleChanged;
    /** The account that changed the role. */
    actorId: string;
    /** The account whose role changed. */
    affectedAccountId: string;
    organizationId?: never;
    metadata: {
        newRole: AccountRole | null;
        previousRole: AccountRole | null;
        scope: RoleChangeScope.Platform;
    };
}

/** An account was deactivated. It belongs to no organization, and has no details of its own. */
export interface AccountDeactivatedEvent {
    type: AuditEventType.AccountDeactivated;
    /** The account that deactivated it, which is the account itself when staff deactivate themselves. */
    actorId: string;
    /** The account that was deactivated. */
    affectedAccountId: string;
    organizationId?: never;
    metadata: Record<string, never>;
}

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

/** An invitation to an organization was accepted. The accepting account is both the actor and the affected account. */
export interface OrganizationInvitationAcceptedEvent {
    type: AuditEventType.OrganizationInvitationAccepted;
    /** The account that accepted the invitation. */
    actorId: string;
    /** The account that accepted the invitation, again, since it is the one the invitation changed. */
    affectedAccountId: string;
    /** The organization the invitation was to. */
    organizationId: string;
    metadata: {
        /** The invitation that was accepted. A grant event written with it carries the same ID. */
        invitationId: string;
        /** The role it offered. */
        role: AccountRole;
    };
}

/** An outstanding invitation to an organization was revoked. The invitee often has no account, so the revoking
 * account is both the actor and the affected account. */
export interface OrganizationInvitationRevokedEvent {
    type: AuditEventType.OrganizationInvitationRevoked;
    /** The account that revoked the invitation, or sent the one that replaced it. */
    actorId: string;
    /** The same account, since the invitee may have none. */
    affectedAccountId: string;
    /** The organization the invitation was to. */
    organizationId: string;
    metadata: {
        /** The invitation that was revoked. */
        invitationId: string;
        /** The role it offered. */
        role: AccountRole;
    };
}

/** An invitation to an organization was sent. The invited email address often has no account, so the sender is both
 * the actor and the affected account. */
export interface OrganizationInvitationSentEvent {
    type: AuditEventType.OrganizationInvitationSent;
    /** The account that sent the invitation. */
    actorId: string;
    /** The account that sent the invitation, again, since the invitee may have none. */
    affectedAccountId: string;
    /** The organization the invitation is to. */
    organizationId: string;
    metadata: {
        /** The invitation that was sent. */
        invitationId: string;
        /** The role it offers. */
        role: AccountRole;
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

/** A ticket was permanently deleted. The deleting account is both the actor and the affected account, since the
 * deletion concerns the organization's ticket rather than another account. It stores the ticket's ID and nothing
 * from the ticket itself, so the event stays after the ticket is gone. */
export interface TicketDeletionCompletedEvent {
    type: AuditEventType.TicketDeletionCompleted;
    /** The account that deleted the ticket. */
    actorId: string;
    /** The same account, since no other account is involved. */
    affectedAccountId: string;
    /** The organization the ticket belonged to. */
    organizationId: string;
    metadata: {
        /** The ticket that was deleted. */
        ticketId: string;
    };
}

/** An export of an organization's tickets finished. The initiating account is both the actor and the affected
 * account, since the export concerns the organization's tickets rather than another account. It stores no ticket
 * content, search term, filter value, file name or file. */
export interface TicketExportCompletedEvent {
    type: AuditEventType.TicketExportCompleted;
    /** The account that started the export. */
    actorId: string;
    /** The same account, since no other account is involved. */
    affectedAccountId: string;
    /** The organization whose tickets were exported. */
    organizationId: string;
    metadata: {
        /** How much of the organization's tickets the export covered. */
        scope: TicketExportScope;
        /** How many tickets the export held. */
        ticketCount?: number;
    };
}

/** An event to record, told apart by its `type`. Each new type is added here, with its own required IDs and
 * metadata. */
type AuditEventInput =
    | AccountActivatedEvent
    | AccountDeactivatedEvent
    | AccountEmailChangedEvent
    | AccountMFAChangedEvent
    | AccountPasswordChangedEvent
    | AccountPasswordResetEvent
    | OrganizationInvitationAcceptedEvent
    | OrganizationInvitationRevokedEvent
    | OrganizationInvitationSentEvent
    | OrganizationRoleChangedEvent
    | PlatformRoleChangedEvent
    | OrganizationMembershipGrantedEvent
    | OrganizationMembershipRemovedEvent
    | TicketDeletionCompletedEvent
    | TicketExportCompletedEvent;

export default AuditEventInput;
