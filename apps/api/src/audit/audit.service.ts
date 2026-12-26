// NPM Modules
import { Injectable } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { isUUID, validate } from 'class-validator';
import { EntityManager } from 'typeorm';

// Custom Modules
import AccountActivatedMetadata from './metadata/account-activated.metadata';
import AccountMFAChangedMetadata from './metadata/account-mfa-changed.metadata';
import AccountRoleChangedMetadata from './metadata/account-role-changed.metadata';
import OrganizationInvitationAcceptedMetadata from './metadata/organization-invitation-accepted.metadata';
import OrganizationInvitationRevokedMetadata from './metadata/organization-invitation-revoked.metadata';
import OrganizationInvitationSentMetadata from './metadata/organization-invitation-sent.metadata';
import OrganizationMembershipGrantedMetadata from './metadata/organization-membership-granted.metadata';
import OrganizationMembershipRemovedMetadata from './metadata/organization-membership-removed.metadata';
import TicketDeletionCompletedMetadata from './metadata/ticket-deletion-completed.metadata';
import TicketExportCompletedMetadata from './metadata/ticket-export-completed.metadata';
import AuditEvent from 'src/database/audit-event.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';
import AuditEventInput from 'src/utils/interfaces/AuditEventInput.interface';

/** What one type of event may carry. */
interface AuditEventRules {
    /** The class that declares the metadata fields, or null for an event that takes none. */
    metadata: ClassConstructor<object> | null;
    /** Whether the event belongs to an organization (`required`), is account-wide (`none`), or depends on the scope
     * in its metadata (`by-scope`): required for the organization scope, and none for the platform scope. */
    organization: 'by-scope' | 'none' | 'required';
}

/** The rules for each event type. A new type without rules here doesn't compile. */
const rulesByType: Record<AuditEventType, AuditEventRules> = {
    [AuditEventType.AccountActivated]: { metadata: AccountActivatedMetadata, organization: 'none' },
    [AuditEventType.AccountEmailChanged]: { metadata: null, organization: 'none' },
    [AuditEventType.AccountMFAChanged]: { metadata: AccountMFAChangedMetadata, organization: 'none' },
    [AuditEventType.AccountPasswordChanged]: { metadata: null, organization: 'none' },
    [AuditEventType.AccountPasswordReset]: { metadata: null, organization: 'none' },
    [AuditEventType.AccountRoleChanged]: { metadata: AccountRoleChangedMetadata, organization: 'by-scope' },
    [AuditEventType.AccountDeactivated]: { metadata: null, organization: 'none' },
    [AuditEventType.OrganizationInvitationAccepted]: {
        metadata: OrganizationInvitationAcceptedMetadata,
        organization: 'required'
    },
    [AuditEventType.OrganizationInvitationRevoked]: {
        metadata: OrganizationInvitationRevokedMetadata,
        organization: 'required'
    },
    [AuditEventType.OrganizationInvitationSent]: {
        metadata: OrganizationInvitationSentMetadata,
        organization: 'required'
    },
    [AuditEventType.OrganizationMembershipGranted]: {
        metadata: OrganizationMembershipGrantedMetadata,
        organization: 'required'
    },
    [AuditEventType.OrganizationMembershipRemoved]: {
        metadata: OrganizationMembershipRemovedMetadata,
        organization: 'required'
    },
    [AuditEventType.TicketDeletionCompleted]: { metadata: TicketDeletionCompletedMetadata, organization: 'required' },
    [AuditEventType.TicketExportCompleted]: { metadata: TicketExportCompletedMetadata, organization: 'required' }
};

/** Writes the audit history. It is the only way the API adds to it.
 *
 * A refusal or a failed write throws, so the caller's transaction rolls back and the change the event describes
 * doesn't happen without its record. Error messages name fields and never repeat their values. */
@Injectable()
export default class AuditService {
    /** Records `event` using `manager`, the entity manager of the transaction that makes the change.
     * @throws Error when `manager` isn't in a transaction, the type is unknown, an ID isn't a UUID, an account-wide
     * event names an organization, or the metadata has a missing, invalid or unexpected field. Nothing is written.
     * @throws QueryFailedError when the database refuses the write. */
    async record(manager: EntityManager, event: AuditEventInput): Promise<void> {
        if (!manager.queryRunner?.isTransactionActive) {
            throw new Error('An audit event must be recorded in the transaction that makes the change.');
        }

        const { actorId, affectedAccountId, organizationId, type } = event;

        if (!Object.prototype.hasOwnProperty.call(rulesByType, type)) {
            throw new Error('Unknown audit event type.');
        }

        const rules = rulesByType[type];
        const metadata = await this.validateMetadata(type, rules.metadata, event.metadata);
        const organization =
            rules.organization === 'by-scope'
                ? metadata.scope === RoleChangeScope.Organization
                    ? 'required'
                    : 'none'
                : rules.organization;
        const required = organization === 'required' ? { organizationId } : {};

        for (const [field, value] of Object.entries({ actorId, affectedAccountId, ...required })) {
            if (!isUUID(value)) {
                throw new Error(`Audit event ${type} needs a UUID for ${field}.`);
            }
        }

        if (organization === 'none' && organizationId !== undefined && organizationId !== null) {
            throw new Error(`Audit event ${type} belongs to no organization.`);
        }

        await manager.insert(AuditEvent, {
            actorId,
            affectedAccountId,
            metadata,
            organizationId,
            type
        });
    }

    /** The metadata to store: `metadata` once it has passed the rules in `declared`, the class of fields the type
     * allows, or none at all when that is null.
     * @throws Error when it isn't a plain object, or a field is missing, invalid or not declared by those rules. */
    private async validateMetadata(
        type: AuditEventType,
        declared: AuditEventRules['metadata'],
        metadata: object
    ): Promise<Record<string, unknown>> {
        if (!metadata || Object.getPrototypeOf(metadata) !== Object.prototype) {
            throw new Error(`Audit event ${type} needs an object for metadata.`);
        }

        if (!declared) {
            if (Object.keys(metadata).length) {
                throw new Error(`Audit event ${type} has invalid metadata: ${Object.keys(metadata).join(', ')}.`);
            }

            return {};
        }

        const instance = plainToInstance(declared, metadata);
        const errors = await validate(instance, {
            forbidNonWhitelisted: true,
            forbidUnknownValues: true,
            whitelist: true
        });

        /** The transformer skips keys such as `constructor` and `__proto__`, so validation never sees them. */
        const dropped = Object.keys(metadata).filter((key) => !Object.prototype.hasOwnProperty.call(instance, key));
        const invalid = [...errors.map(({ property }) => property), ...dropped];

        if (invalid.length) {
            const fields = invalid.join(', ');

            throw new Error(`Audit event ${type} has invalid metadata: ${fields}.`);
        }

        return { ...instance };
    }
}
