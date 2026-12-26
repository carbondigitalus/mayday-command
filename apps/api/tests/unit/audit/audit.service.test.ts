// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';
import { EntityManager } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import MFAMethod from '@mayday-command/utils/enums/MFAMethod.enum';

// Custom Modules
import AuditModule from 'src/audit/audit.module';
import AuditService from 'src/audit/audit.service';
import AuditEvent from 'src/database/audit-event.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AccountActivationType from 'src/utils/enums/AccountActivationType.enum';
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';
import MFAOperation from 'src/utils/enums/MFAOperation.enum';
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';
import TicketExportScope from 'src/utils/enums/TicketExportScope.enum';
import AuditEventInput, {
    OrganizationMembershipGrantedEvent,
    OrganizationMembershipRemovedEvent
} from 'src/utils/interfaces/AuditEventInput.interface';

describe('AuditService', () => {
    let insert: jest.Mock;
    let service: AuditService;

    const event: OrganizationMembershipRemovedEvent = {
        actorId: '0b7e0a52-6a0e-4b52-9d0c-1f1f4f0b8a01',
        affectedAccountId: '5f4b7c1e-2f3a-4a7e-8f34-7b0a9d3f2c02',
        metadata: { role: AccountRole.OrganizationAdmin },
        organizationId: 'a3c2d8b4-91ce-4f0f-a6d2-3c5e8e7b4d03',
        type: AuditEventType.OrganizationMembershipRemoved
    };

    /** The part of an entity manager the service uses, inside a transaction or not. */
    const managerIn = (isTransactionActive: boolean) =>
        Object.assign(new EntityManager(undefined), { insert, queryRunner: { isTransactionActive } });

    /** Records `changes` applied to the valid event, as a caller that ignored the types would. */
    const recordChanged = (changes: object) =>
        service.record(managerIn(true), Object.assign({ ...event }, changes) as AuditEventInput);

    beforeEach(async () => {
        insert = jest.fn().mockResolvedValue(undefined);

        const module: TestingModule = await Test.createTestingModule({ imports: [AuditModule] }).compile();

        service = module.get(AuditService);
    });

    it('writes each column of the event with the caller’s manager', async () => {
        await service.record(managerIn(true), event);

        expect(insert).toHaveBeenCalledWith(AuditEvent, event);
    });

    it('accepts the organization member role', async () => {
        await recordChanged({ metadata: { role: AccountRole.OrganizationMember } });

        expect(insert).toHaveBeenCalledTimes(1);
    });

    it('refuses a manager that is not in a transaction', async () => {
        await expect(service.record(managerIn(false), event)).rejects.toThrow('in the transaction');
        await expect(service.record(Object.assign(new EntityManager(undefined), { insert }), event)).rejects.toThrow(
            'in the transaction'
        );
        expect(insert).not.toHaveBeenCalled();
    });

    it.each(['organization.deleted', 'constructor'])('refuses the unknown type %s', async (type) => {
        await expect(recordChanged({ type })).rejects.toThrow('Unknown audit event type.');
        expect(insert).not.toHaveBeenCalled();
    });

    it.each(['actorId', 'affectedAccountId', 'organizationId'])('requires a UUID for %s', async (field) => {
        for (const value of [undefined, null, '', 'not-a-uuid']) {
            await expect(recordChanged({ [field]: value })).rejects.toThrow(`needs a UUID for ${field}.`);
        }

        expect(insert).not.toHaveBeenCalled();
    });

    it.each([undefined, null, 'text', 1, [], new Date()])('refuses metadata of %p', async (metadata) => {
        await expect(recordChanged({ metadata })).rejects.toThrow('needs an object for metadata.');
        expect(insert).not.toHaveBeenCalled();
    });

    it.each([{}, { role: 'owner' }, { role: AccountRole.PlatformAdmin }])(
        'refuses the role in %p',
        async (metadata) => {
            await expect(recordChanged({ metadata })).rejects.toThrow('has invalid metadata: role.');
            expect(insert).not.toHaveBeenCalled();
        }
    );

    it.each(['password', 'token', 'note'])('refuses the unexpected field %s without repeating it', async (field) => {
        const refused = recordChanged({ metadata: { role: AccountRole.OrganizationAdmin, [field]: 'hunter2-secret' } });

        await expect(refused).rejects.toThrow(`has invalid metadata: ${field}.`);
        await expect(refused).rejects.not.toThrow('hunter2');
        expect(insert).not.toHaveBeenCalled();
    });

    it.each(['constructor', '__proto__'])('refuses the key %s, which the transformer skips', async (key) => {
        const metadata = JSON.parse(`{ "${key}": "hunter2-secret", "role": "${AccountRole.OrganizationAdmin}" }`);

        await expect(recordChanged({ metadata })).rejects.toThrow(`has invalid metadata: ${key}.`);
        expect(insert).not.toHaveBeenCalled();
    });

    describe('organization.membership.granted', () => {
        const granted: OrganizationMembershipGrantedEvent = {
            actorId: event.affectedAccountId,
            affectedAccountId: event.affectedAccountId,
            metadata: {
                invitationId: '7d9f4c52-0a1b-4f3e-9c6d-2b8e1a5c7f04',
                role: AccountRole.OrganizationMember,
                source: AuditGrantSource.Invitation
            },
            organizationId: event.organizationId,
            type: AuditEventType.OrganizationMembershipGranted
        };

        /** Records `changes` applied to the valid invitation grant. */
        const recordGranted = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...granted }, changes) as AuditEventInput);

        it('writes a grant from an invitation, with its invitation ID', async () => {
            await service.record(managerIn(true), granted);

            expect(insert).toHaveBeenCalledWith(AuditEvent, granted);
        });

        it('writes a grant from organization creation, which has no invitation', async () => {
            const created: OrganizationMembershipGrantedEvent = {
                ...granted,
                metadata: { role: AccountRole.OrganizationAdmin, source: AuditGrantSource.OrganizationCreation }
            };

            await service.record(managerIn(true), created);

            expect(insert).toHaveBeenCalledTimes(1);
            expect(JSON.parse(JSON.stringify(insert.mock.calls[0][1].metadata))).toEqual({
                role: AccountRole.OrganizationAdmin,
                source: 'organization-creation'
            });
        });

        it.each([
            [
                'an invitation grant without its invitation ID',
                { role: AccountRole.OrganizationMember, source: 'invitation' }
            ],
            [
                'an invitation ID that is not a UUID',
                { invitationId: 'invite-1', role: AccountRole.OrganizationMember, source: 'invitation' }
            ],
            [
                'an invitation ID on a grant that was not from an invitation',
                {
                    invitationId: '7d9f4c52-0a1b-4f3e-9c6d-2b8e1a5c7f04',
                    role: AccountRole.OrganizationMember,
                    source: 'organization-creation'
                }
            ],
            ['an unknown source', { role: AccountRole.OrganizationMember, source: 'import' }],
            ['a missing source', { role: AccountRole.OrganizationMember }],
            [
                'a platform role',
                {
                    invitationId: '7d9f4c52-0a1b-4f3e-9c6d-2b8e1a5c7f04',
                    role: AccountRole.PlatformAdmin,
                    source: 'invitation'
                }
            ],
            [
                'an extra field',
                {
                    invitationId: '7d9f4c52-0a1b-4f3e-9c6d-2b8e1a5c7f04',
                    password: 'hunter2-secret',
                    role: AccountRole.OrganizationMember,
                    source: 'invitation'
                }
            ]
        ])('refuses %s', async (_name, metadata) => {
            await expect(recordGranted({ metadata })).rejects.toThrow('has invalid metadata');
            await expect(recordGranted({ metadata })).rejects.not.toThrow('hunter2');
            expect(insert).not.toHaveBeenCalled();
        });

        it('still needs the three IDs', async () => {
            await expect(recordGranted({ actorId: undefined })).rejects.toThrow('needs a UUID for actorId.');
        });
    });

    describe('account.mfa.changed', () => {
        const mfaChanged: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: { method: MFAMethod.Email, operation: MFAOperation.Enrolled },
            type: AuditEventType.AccountMFAChanged
        };

        /** Records `changes` applied to the valid MFA change. */
        const recordMFAChanged = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...mfaChanged }, changes) as AuditEventInput);

        it('writes an account-wide event with its operation and factor', async () => {
            await service.record(managerIn(true), mfaChanged);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                actorId: event.actorId,
                affectedAccountId: event.affectedAccountId,
                metadata: { method: 'email', operation: 'enrolled' },
                organizationId: undefined,
                type: AuditEventType.AccountMFAChanged
            });
        });

        it.each(Object.values(MFAOperation))('accepts the operation %s', async (operation) => {
            await recordMFAChanged({ metadata: { method: MFAMethod.Email, operation } });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it('accepts an operation with no factor, such as an administrative reset of all 2FA', async () => {
            await recordMFAChanged({ metadata: { operation: MFAOperation.AdministrativeReset } });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it.each<object>([
            {},
            { method: MFAMethod.Email },
            { method: MFAMethod.Email, operation: 'disabled' },
            { method: MFAMethod.Email, operation: undefined }
        ])('refuses the metadata %p without an operation it knows', async (metadata) => {
            await expect(recordMFAChanged({ metadata })).rejects.toThrow('has invalid metadata: operation.');
            expect(insert).not.toHaveBeenCalled();
        });

        it('refuses a factor it does not know', async () => {
            await expect(
                recordMFAChanged({ metadata: { method: 'sms', operation: MFAOperation.Enrolled } })
            ).rejects.toThrow('has invalid metadata: method.');
        });

        it.each(['code', 'oneTimePasscode', 'recoveryCode', 'secret', 'constructor'])(
            'refuses a %s field without repeating its value',
            async (field) => {
                const metadata = { operation: MFAOperation.Enrolled, [field]: 'hunter2-secret' };

                await expect(recordMFAChanged({ metadata })).rejects.toThrow('has invalid metadata');
                await expect(recordMFAChanged({ metadata })).rejects.not.toThrow('hunter2');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it('refuses an organization', async () => {
            await expect(recordMFAChanged({ organizationId: event.organizationId })).rejects.toThrow(
                'belongs to no organization.'
            );
            expect(insert).not.toHaveBeenCalled();
        });

        it.each([undefined, null, [], 'text'])('refuses metadata of %p', async (metadata) => {
            await expect(recordMFAChanged({ metadata })).rejects.toThrow('needs an object for metadata.');
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordMFAChanged({ [field]: 'not-a-uuid' })).rejects.toThrow(`needs a UUID for ${field}.`);
        });
    });

    describe('account.activated', () => {
        const activated: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: { activationType: AccountActivationType.Reactivation },
            type: AuditEventType.AccountActivated
        };

        /** Records `changes` applied to the valid reactivation. */
        const recordActivated = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...activated }, changes) as AuditEventInput);

        it('writes an account-wide event with its activation type', async () => {
            await service.record(managerIn(true), activated);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                actorId: event.actorId,
                affectedAccountId: event.affectedAccountId,
                metadata: { activationType: 'reactivation' },
                organizationId: undefined,
                type: AuditEventType.AccountActivated
            });
        });

        it.each<object>([{}, { activationType: 'initial' }, { activationType: undefined }])(
            'refuses the metadata %p',
            async (metadata) => {
                await expect(recordActivated({ metadata })).rejects.toThrow('has invalid metadata: activationType.');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it('refuses an extra field without repeating it', async () => {
            const metadata = { activationType: 'reactivation', password: 'hunter2-secret' };

            await expect(recordActivated({ metadata })).rejects.toThrow('has invalid metadata: password.');
            await expect(recordActivated({ metadata })).rejects.not.toThrow('hunter2');
            expect(insert).not.toHaveBeenCalled();
        });

        it('refuses an organization', async () => {
            await expect(recordActivated({ organizationId: event.organizationId })).rejects.toThrow(
                'belongs to no organization.'
            );
        });
    });

    describe('account.deactivated', () => {
        const deactivated: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: {},
            type: AuditEventType.AccountDeactivated
        };

        /** Records `changes` applied to the valid deactivation. */
        const recordDeactivated = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...deactivated }, changes) as AuditEventInput);

        it('writes an account-wide event with no organization and no metadata', async () => {
            await service.record(managerIn(true), deactivated);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                actorId: event.actorId,
                affectedAccountId: event.affectedAccountId,
                metadata: {},
                organizationId: undefined,
                type: AuditEventType.AccountDeactivated
            });
        });

        it('accepts an organization ID of null', async () => {
            await recordDeactivated({ organizationId: null });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it('refuses an organization', async () => {
            await expect(recordDeactivated({ organizationId: event.organizationId })).rejects.toThrow(
                'belongs to no organization.'
            );
            expect(insert).not.toHaveBeenCalled();
        });

        it.each<object>([{ password: 'hunter2-secret' }, { constructor: 'x' }, { reason: 'because' }])(
            'refuses the metadata %p',
            async (metadata) => {
                await expect(recordDeactivated({ metadata })).rejects.toThrow('has invalid metadata');
                await expect(recordDeactivated({ metadata })).rejects.not.toThrow('hunter2');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it.each([undefined, null, [], 'text'])('refuses metadata of %p', async (metadata) => {
            await expect(recordDeactivated({ metadata })).rejects.toThrow('needs an object for metadata.');
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordDeactivated({ [field]: 'not-a-uuid' })).rejects.toThrow(`needs a UUID for ${field}.`);
        });
    });

    describe('account.password.reset', () => {
        const passwordReset: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: {},
            type: AuditEventType.AccountPasswordReset
        };

        /** Records `changes` applied to the valid reset. */
        const recordPasswordReset = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...passwordReset }, changes) as AuditEventInput);

        it('writes an account-wide event with no organization and no metadata', async () => {
            await service.record(managerIn(true), passwordReset);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                actorId: event.actorId,
                affectedAccountId: event.affectedAccountId,
                metadata: {},
                organizationId: undefined,
                type: AuditEventType.AccountPasswordReset
            });
        });

        it('accepts an organization ID of null', async () => {
            await recordPasswordReset({ organizationId: null });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it('refuses an organization', async () => {
            await expect(recordPasswordReset({ organizationId: event.organizationId })).rejects.toThrow(
                'belongs to no organization.'
            );
            expect(insert).not.toHaveBeenCalled();
        });

        it.each<object>([{ password: 'hunter2-secret' }, { constructor: 'x' }, { reason: 'because' }])(
            'refuses the metadata %p',
            async (metadata) => {
                await expect(recordPasswordReset({ metadata })).rejects.toThrow('has invalid metadata');
                await expect(recordPasswordReset({ metadata })).rejects.not.toThrow('hunter2');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it.each([undefined, null, [], 'text'])('refuses metadata of %p', async (metadata) => {
            await expect(recordPasswordReset({ metadata })).rejects.toThrow('needs an object for metadata.');
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordPasswordReset({ [field]: 'not-a-uuid' })).rejects.toThrow(`needs a UUID for ${field}.`);
        });
    });

    describe('account.password.changed', () => {
        const passwordChanged: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: {},
            type: AuditEventType.AccountPasswordChanged
        };

        /** Records `changes` applied to the valid change. */
        const recordPasswordChanged = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...passwordChanged }, changes) as AuditEventInput);

        it('writes an account-wide event with no organization and no metadata', async () => {
            await service.record(managerIn(true), passwordChanged);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                actorId: event.actorId,
                affectedAccountId: event.affectedAccountId,
                metadata: {},
                organizationId: undefined,
                type: AuditEventType.AccountPasswordChanged
            });
        });

        it('accepts an organization ID of null', async () => {
            await recordPasswordChanged({ organizationId: null });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it('refuses an organization', async () => {
            await expect(recordPasswordChanged({ organizationId: event.organizationId })).rejects.toThrow(
                'belongs to no organization.'
            );
            expect(insert).not.toHaveBeenCalled();
        });

        it.each<object>([{ password: 'hunter2-secret' }, { constructor: 'x' }, { reason: 'because' }])(
            'refuses the metadata %p',
            async (metadata) => {
                await expect(recordPasswordChanged({ metadata })).rejects.toThrow('has invalid metadata');
                await expect(recordPasswordChanged({ metadata })).rejects.not.toThrow('hunter2');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it.each([undefined, null, [], 'text'])('refuses metadata of %p', async (metadata) => {
            await expect(recordPasswordChanged({ metadata })).rejects.toThrow('needs an object for metadata.');
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordPasswordChanged({ [field]: 'not-a-uuid' })).rejects.toThrow(
                `needs a UUID for ${field}.`
            );
        });
    });

    describe('account.email.changed', () => {
        const emailChanged: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: {},
            type: AuditEventType.AccountEmailChanged
        };

        /** Records `changes` applied to the valid email change. */
        const recordEmailChanged = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...emailChanged }, changes) as AuditEventInput);

        it('writes an account-wide event with no organization and no metadata', async () => {
            await service.record(managerIn(true), emailChanged);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                actorId: event.actorId,
                affectedAccountId: event.affectedAccountId,
                metadata: {},
                organizationId: undefined,
                type: AuditEventType.AccountEmailChanged
            });
        });

        it('accepts an organization ID of null', async () => {
            await recordEmailChanged({ organizationId: null });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it('refuses an organization', async () => {
            await expect(recordEmailChanged({ organizationId: event.organizationId })).rejects.toThrow(
                'belongs to no organization.'
            );
            expect(insert).not.toHaveBeenCalled();
        });

        it.each<object>([
            { email: 'hunter2-secret@example.com' },
            { newEmail: 'hunter2-secret@example.com' },
            { previousEmail: 'hunter2-secret@example.com' },
            { token: 'hunter2-secret' },
            { constructor: 'x' }
        ])('refuses the metadata %p', async (metadata) => {
            await expect(recordEmailChanged({ metadata })).rejects.toThrow('has invalid metadata');
            await expect(recordEmailChanged({ metadata })).rejects.not.toThrow('hunter2');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each([undefined, null, [], 'text'])('refuses metadata of %p', async (metadata) => {
            await expect(recordEmailChanged({ metadata })).rejects.toThrow('needs an object for metadata.');
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordEmailChanged({ [field]: 'not-a-uuid' })).rejects.toThrow(`needs a UUID for ${field}.`);
        });
    });

    describe('ticket.deletion.completed', () => {
        const deleted: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.actorId,
            metadata: { ticketId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05' },
            organizationId: event.organizationId,
            type: AuditEventType.TicketDeletionCompleted
        };

        /** Records `changes` applied to the valid deletion. */
        const recordDeleted = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...deleted }, changes) as AuditEventInput);

        it('writes the ticket ID with the organization', async () => {
            await service.record(managerIn(true), deleted);

            expect(insert).toHaveBeenCalledWith(AuditEvent, deleted);
        });

        it.each<object>([{}, { ticketId: 'not-a-uuid' }, { ticketId: 42 }])(
            'refuses the metadata %p',
            async (metadata) => {
                await expect(recordDeleted({ metadata })).rejects.toThrow('has invalid metadata');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it.each(['subject', 'body', 'requester', 'attachments', 'constructor'])(
            'refuses the extra field %s without repeating its value',
            async (field) => {
                const metadata = { ...deleted.metadata, [field]: 'secret-value-123' };

                await expect(recordDeleted({ metadata })).rejects.toThrow('has invalid metadata');
                await expect(recordDeleted({ metadata })).rejects.not.toThrow('secret-value');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it.each([undefined, null, [], 'text'])('refuses metadata of %p', async (metadata) => {
            await expect(recordDeleted({ metadata })).rejects.toThrow('needs an object for metadata.');
        });

        it.each([undefined, null, 'not-a-uuid'])('needs an organization (%p)', async (organizationId) => {
            await expect(recordDeleted({ organizationId })).rejects.toThrow('needs a UUID for organizationId.');
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordDeleted({ [field]: 'not-a-uuid' })).rejects.toThrow(`needs a UUID for ${field}.`);
        });
    });

    describe('ticket.export.completed', () => {
        const exported: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.actorId,
            metadata: { scope: TicketExportScope.Organization, ticketCount: 12 },
            organizationId: event.organizationId,
            type: AuditEventType.TicketExportCompleted
        };

        /** Records `changes` applied to the valid export. */
        const recordExported = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...exported }, changes) as AuditEventInput);

        it('writes the scope and ticket count with the organization', async () => {
            await service.record(managerIn(true), exported);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                ...exported,
                metadata: { scope: 'organization', ticketCount: 12 }
            });
        });

        it.each(Object.values(TicketExportScope))('accepts the scope %s', async (scope) => {
            await recordExported({ metadata: { scope, ticketCount: 1 } });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it.each<object>([{ ticketCount: 0 }, {}])('accepts the count %p, or none', async (count) => {
            await recordExported({ metadata: { scope: TicketExportScope.Filtered, ...count } });

            expect(insert).toHaveBeenCalledTimes(1);
        });

        it.each<object>([
            {},
            { ticketCount: 3 },
            { scope: 'everything' },
            { scope: TicketExportScope.Ticket, ticketCount: -1 },
            { scope: TicketExportScope.Ticket, ticketCount: 1.5 },
            { scope: TicketExportScope.Ticket, ticketCount: '3' }
        ])('refuses the metadata %p', async (metadata) => {
            await expect(recordExported({ metadata })).rejects.toThrow('has invalid metadata');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each(['subject', 'body', 'search', 'filters', 'fileName', 'file', 'constructor'])(
            'refuses the extra field %s without repeating its value',
            async (field) => {
                const metadata = { ...exported.metadata, [field]: 'secret-value-123' };

                await expect(recordExported({ metadata })).rejects.toThrow('has invalid metadata');
                await expect(recordExported({ metadata })).rejects.not.toThrow('secret-value');
                expect(insert).not.toHaveBeenCalled();
            }
        );

        it.each([undefined, null, [], 'text'])('refuses metadata of %p', async (metadata) => {
            await expect(recordExported({ metadata })).rejects.toThrow('needs an object for metadata.');
        });

        it.each([undefined, null, 'not-a-uuid'])('needs an organization (%p)', async (organizationId) => {
            await expect(recordExported({ organizationId })).rejects.toThrow('needs a UUID for organizationId.');
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordExported({ [field]: 'not-a-uuid' })).rejects.toThrow(`needs a UUID for ${field}.`);
        });
    });

    describe('organization.invitation.sent', () => {
        const sent: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.actorId,
            metadata: { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: AccountRole.OrganizationMember },
            organizationId: event.organizationId,
            type: AuditEventType.OrganizationInvitationSent
        };

        /** Records `changes` applied to the valid send. */
        const recordSent = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...sent }, changes) as AuditEventInput);

        it('writes the invitation and its role with the organization', async () => {
            await service.record(managerIn(true), sent);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                ...sent,
                metadata: { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: 'organization:member' }
            });
        });

        it.each<object>([
            {},
            { role: AccountRole.OrganizationAdmin },
            { invitationId: 'not-a-uuid', role: AccountRole.OrganizationAdmin },
            { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: AccountRole.PlatformAgent },
            { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: 'owner' }
        ])('refuses the metadata %p', async (metadata) => {
            await expect(recordSent({ metadata })).rejects.toThrow('has invalid metadata');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each(['invitedEmail', 'token'])('refuses the extra field %s without repeating its value', async (field) => {
            const metadata = { ...sent.metadata, [field]: 'secret-value-123' };

            await expect(recordSent({ metadata })).rejects.toThrow(`has invalid metadata: ${field}.`);
            await expect(recordSent({ metadata })).rejects.not.toThrow('secret-value');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each([undefined, null, 'not-a-uuid'])('needs an organization (%p)', async (organizationId) => {
            await expect(recordSent({ organizationId })).rejects.toThrow('needs a UUID for organizationId.');
        });
    });

    describe('organization.invitation.accepted', () => {
        const accepted: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.actorId,
            metadata: { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: AccountRole.OrganizationMember },
            organizationId: event.organizationId,
            type: AuditEventType.OrganizationInvitationAccepted
        };

        /** Records `changes` applied to the valid acceptance. */
        const recordAccepted = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...accepted }, changes) as AuditEventInput);

        it('writes the invitation and its role with the organization', async () => {
            await service.record(managerIn(true), accepted);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                ...accepted,
                metadata: { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: 'organization:member' }
            });
        });

        it.each<object>([
            {},
            { role: AccountRole.OrganizationAdmin },
            { invitationId: 'not-a-uuid', role: AccountRole.OrganizationAdmin },
            { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: AccountRole.PlatformAgent }
        ])('refuses the metadata %p', async (metadata) => {
            await expect(recordAccepted({ metadata })).rejects.toThrow('has invalid metadata');
            expect(insert).not.toHaveBeenCalled();
        });

        it('refuses an extra field without repeating its value', async () => {
            const metadata = { ...accepted.metadata, token: 'secret-value-123' };

            await expect(recordAccepted({ metadata })).rejects.toThrow('has invalid metadata: token.');
            await expect(recordAccepted({ metadata })).rejects.not.toThrow('secret-value');
        });

        it.each([undefined, null, 'not-a-uuid'])('needs an organization (%p)', async (organizationId) => {
            await expect(recordAccepted({ organizationId })).rejects.toThrow('needs a UUID for organizationId.');
        });
    });

    describe('organization.invitation.revoked', () => {
        const revoked: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.actorId,
            metadata: { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: AccountRole.OrganizationMember },
            organizationId: event.organizationId,
            type: AuditEventType.OrganizationInvitationRevoked
        };

        /** Records `changes` applied to the valid revocation. */
        const recordRevoked = (changes: object) =>
            service.record(managerIn(true), Object.assign({ ...revoked }, changes) as AuditEventInput);

        it('writes the invitation and its role with the organization', async () => {
            await service.record(managerIn(true), revoked);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                ...revoked,
                metadata: { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: 'organization:member' }
            });
        });

        it.each<object>([
            {},
            { role: AccountRole.OrganizationAdmin },
            { invitationId: 'not-a-uuid', role: AccountRole.OrganizationAdmin },
            { invitationId: '7d9f3a52-1c8e-4b6a-9e0d-2a4c6e8f1b05', role: AccountRole.PlatformAgent }
        ])('refuses the metadata %p', async (metadata) => {
            await expect(recordRevoked({ metadata })).rejects.toThrow('has invalid metadata');
            expect(insert).not.toHaveBeenCalled();
        });

        it('refuses an extra field without repeating its value', async () => {
            const metadata = { ...revoked.metadata, token: 'secret-value-123' };

            await expect(recordRevoked({ metadata })).rejects.toThrow('has invalid metadata: token.');
            await expect(recordRevoked({ metadata })).rejects.not.toThrow('secret-value');
        });

        it.each([undefined, null, 'not-a-uuid'])('needs an organization (%p)', async (organizationId) => {
            await expect(recordRevoked({ organizationId })).rejects.toThrow('needs a UUID for organizationId.');
        });
    });

    describe('account.role.changed', () => {
        const orgChange: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: {
                newRole: AccountRole.OrganizationAdmin,
                previousRole: AccountRole.OrganizationMember,
                scope: RoleChangeScope.Organization
            },
            organizationId: event.organizationId,
            type: AuditEventType.AccountRoleChanged
        };
        const platformChange: AuditEventInput = {
            actorId: event.actorId,
            affectedAccountId: event.affectedAccountId,
            metadata: { newRole: AccountRole.PlatformAgent, previousRole: null, scope: RoleChangeScope.Platform },
            type: AuditEventType.AccountRoleChanged
        };

        /** Records `changes` applied to `base`. */
        const recordChange = (base: AuditEventInput, changes: object) =>
            service.record(managerIn(true), Object.assign({ ...base }, changes) as AuditEventInput);

        it('writes an organization change with its organization', async () => {
            await service.record(managerIn(true), orgChange);

            expect(insert).toHaveBeenCalledWith(AuditEvent, {
                ...orgChange,
                metadata: { newRole: 'organization:admin', previousRole: 'organization:member', scope: 'organization' }
            });
        });

        it('writes a platform change with no organization, from or to no role', async () => {
            await service.record(managerIn(true), platformChange);
            await recordChange(platformChange, {
                metadata: { newRole: null, previousRole: AccountRole.PlatformAdmin, scope: RoleChangeScope.Platform }
            });

            expect(insert).toHaveBeenCalledTimes(2);
        });

        it.each<object>([
            { newRole: AccountRole.PlatformAgent, previousRole: AccountRole.OrganizationMember },
            { newRole: null, previousRole: AccountRole.OrganizationMember },
            { newRole: AccountRole.OrganizationAdmin, previousRole: null },
            { newRole: 'owner', previousRole: AccountRole.OrganizationMember }
        ])('refuses the roles %p for the organization scope', async (roles) => {
            await expect(
                recordChange(orgChange, { metadata: { ...roles, scope: RoleChangeScope.Organization } })
            ).rejects.toThrow('has invalid metadata');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each<object>([
            { newRole: AccountRole.OrganizationAdmin, previousRole: null },
            { newRole: AccountRole.PlatformAgent, previousRole: AccountRole.OrganizationMember },
            { newRole: 'owner', previousRole: null }
        ])('refuses the roles %p for the platform scope', async (roles) => {
            await expect(
                recordChange(platformChange, { metadata: { ...roles, scope: RoleChangeScope.Platform } })
            ).rejects.toThrow('has invalid metadata');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each([
            [orgChange, AccountRole.OrganizationAdmin, RoleChangeScope.Organization],
            [platformChange, AccountRole.PlatformAgent, RoleChangeScope.Platform],
            [platformChange, null, RoleChangeScope.Platform]
        ])('refuses a role that did not change', async (base, role, scope) => {
            await expect(
                recordChange(base, { metadata: { newRole: role, previousRole: role, scope } })
            ).rejects.toThrow('has invalid metadata: newRole.');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each([undefined, 'team', 'Organization'])('refuses the scope %p', async (scope) => {
            await expect(
                recordChange(orgChange, {
                    metadata: {
                        newRole: AccountRole.OrganizationAdmin,
                        previousRole: AccountRole.OrganizationMember,
                        scope
                    }
                })
            ).rejects.toThrow('has invalid metadata');
            expect(insert).not.toHaveBeenCalled();
        });

        it('refuses an extra field without repeating it', async () => {
            const metadata = { ...platformChange.metadata, password: 'hunter2-secret' };

            await expect(recordChange(platformChange, { metadata })).rejects.toThrow('has invalid metadata: password.');
            await expect(recordChange(platformChange, { metadata })).rejects.not.toThrow('hunter2');
            expect(insert).not.toHaveBeenCalled();
        });

        it.each([undefined, null, 'not-a-uuid'])(
            'needs an organization for the organization scope (%p)',
            async (id) => {
                await expect(recordChange(orgChange, { organizationId: id })).rejects.toThrow(
                    'needs a UUID for organizationId.'
                );
            }
        );

        it('refuses an organization for the platform scope', async () => {
            await expect(recordChange(platformChange, { organizationId: event.organizationId })).rejects.toThrow(
                'belongs to no organization.'
            );
        });

        it.each(['actorId', 'affectedAccountId'])('still needs a UUID for %s', async (field) => {
            await expect(recordChange(platformChange, { [field]: 'x' })).rejects.toThrow(`needs a UUID for ${field}.`);
        });
    });

    it('passes a failed write to the caller unchanged', async () => {
        const failure = new Error('connection lost');

        insert.mockRejectedValue(failure);

        await expect(service.record(managerIn(true), event)).rejects.toBe(failure);
    });
});
