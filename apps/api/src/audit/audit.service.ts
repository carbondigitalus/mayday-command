// NPM Modules
import { Injectable } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { isUUID, validate } from 'class-validator';
import { EntityManager } from 'typeorm';

// Custom Modules
import OrganizationMembershipGrantedMetadata from './metadata/organization-membership-granted.metadata';
import OrganizationMembershipRemovedMetadata from './metadata/organization-membership-removed.metadata';
import AuditEvent from 'src/database/audit-event.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditEventInput from 'src/utils/interfaces/AuditEventInput.interface';

/** The rules for each event type's metadata. A new type without rules here doesn't compile. */
const metadataByType: Record<AuditEventType, ClassConstructor<object>> = {
    [AuditEventType.OrganizationMembershipGranted]: OrganizationMembershipGrantedMetadata,
    [AuditEventType.OrganizationMembershipRemoved]: OrganizationMembershipRemovedMetadata
};

/** Writes the audit history. It is the only way the API adds to it.
 *
 * A refusal or a failed write throws, so the caller's transaction rolls back and the change the event describes
 * doesn't happen without its record. Error messages name fields and never repeat their values. */
@Injectable()
export default class AuditService {
    /** Records `event` using `manager`, the entity manager of the transaction that makes the change.
     * @throws Error when `manager` isn't in a transaction, the type is unknown, an ID isn't a UUID, or the metadata
     * has a missing, invalid or unexpected field. Nothing is written.
     * @throws QueryFailedError when the database refuses the write. */
    async record(manager: EntityManager, event: AuditEventInput): Promise<void> {
        if (!manager.queryRunner?.isTransactionActive) {
            throw new Error('An audit event must be recorded in the transaction that makes the change.');
        }

        const { actorId, affectedAccountId, organizationId, type } = event;

        if (!Object.prototype.hasOwnProperty.call(metadataByType, type)) {
            throw new Error('Unknown audit event type.');
        }

        for (const [field, value] of Object.entries({ actorId, affectedAccountId, organizationId })) {
            if (!isUUID(value)) {
                throw new Error(`Audit event ${type} needs a UUID for ${field}.`);
            }
        }

        const metadata = await this.validateMetadata(type, event.metadata);

        await manager.insert(AuditEvent, {
            actorId,
            affectedAccountId,
            metadata,
            organizationId,
            type
        });
    }

    /** The metadata to store: `metadata` once it has passed the rules for `type`.
     * @throws Error when it isn't a plain object, or a field is missing, invalid or not declared by those rules. */
    private async validateMetadata(type: AuditEventType, metadata: object): Promise<Record<string, unknown>> {
        if (!metadata || Object.getPrototypeOf(metadata) !== Object.prototype) {
            throw new Error(`Audit event ${type} needs an object for metadata.`);
        }

        const instance = plainToInstance(metadataByType[type], metadata);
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
