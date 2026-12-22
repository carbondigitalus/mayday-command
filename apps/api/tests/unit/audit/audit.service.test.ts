// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';
import { EntityManager } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AuditModule from 'src/audit/audit.module';
import AuditService from 'src/audit/audit.service';
import AuditEvent from 'src/database/audit-event.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditEventInput, { OrganizationMembershipRemovedEvent } from 'src/utils/interfaces/AuditEventInput.interface';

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

    it('passes a failed write to the caller unchanged', async () => {
        const failure = new Error('connection lost');

        insert.mockRejectedValue(failure);

        await expect(service.record(managerIn(true), event)).rejects.toBe(failure);
    });
});
