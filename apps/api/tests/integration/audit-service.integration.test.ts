// NPM Modules
import { randomUUID } from 'crypto';
import { DataSource, EntityManager } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import createIntegrationApp, { IntegrationApp } from './support/app';
import AuditService from 'src/audit/audit.service';
import AuditEvent from 'src/database/audit-event.entity';
import Organization from 'src/database/organization.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';
import AuditEventInput from 'src/utils/interfaces/AuditEventInput.interface';

/** The service writes with its caller's transaction, so these tests commit, roll back and break real ones in a real
 * PostgreSQL. Each stands in for a caller with a change of its own: renaming an organization. */
describe('audit service', () => {
    let auditService: AuditService;
    let dataSource: DataSource;
    let harness: IntegrationApp;

    /** A valid event for `organizationId`, with an actor and an affected account no other test uses. */
    const removalFrom = (organizationId: string): AuditEventInput => ({
        actorId: randomUUID(),
        affectedAccountId: randomUUID(),
        metadata: { role: AccountRole.OrganizationMember },
        organizationId,
        type: AuditEventType.OrganizationMembershipRemoved
    });

    /** The events stored for `organizationId`, read on a connection outside any test's transaction. */
    const eventsOf = (organizationId: string) => dataSource.getRepository(AuditEvent).findBy({ organizationId });

    /** A saved organization for a test to change. */
    const newOrganization = () => dataSource.getRepository(Organization).save({ name: 'Before' });

    /** The organization's name as committed. */
    const nameOf = async (id: string) => (await dataSource.getRepository(Organization).findOneByOrFail({ id })).name;

    /** The caller's own change, made in its transaction. */
    const rename = (manager: EntityManager, id: string) => manager.update(Organization, id, { name: 'After' });

    beforeAll(async () => {
        harness = await createIntegrationApp();
        auditService = harness.app.get(AuditService);
        dataSource = harness.app.get(DataSource);
    });

    beforeEach(async () => {
        await harness.reset();
    });

    afterAll(async () => {
        await harness.close();
    });

    it('B1. commits the event with the caller’s change, and not before it', async () => {
        const { id } = await newOrganization();
        const event = removalFrom(id);

        await dataSource.transaction(async (manager) => {
            await rename(manager, id);
            await auditService.record(manager, event);

            expect(await eventsOf(id)).toEqual([]);
        });

        expect(await nameOf(id)).toBe('After');
        expect(await eventsOf(id)).toEqual([{ ...event, createdOn: expect.any(Date), id: expect.any(String) }]);
    });

    it('B2. keeps no event when the caller’s transaction rolls back', async () => {
        const { id } = await newOrganization();
        const failure = new Error('the caller failed after recording');

        await expect(
            dataSource.transaction(async (manager) => {
                await rename(manager, id);
                await auditService.record(manager, removalFrom(id));

                throw failure;
            })
        ).rejects.toBe(failure);

        expect(await nameOf(id)).toBe('Before');
        expect(await eventsOf(id)).toEqual([]);
    });

    it('B3. rolls back the caller’s change when the database refuses the event', async () => {
        const { id } = await newOrganization();

        await expect(
            dataSource.transaction(async (manager) => {
                await rename(manager, id);
                /** From here PostgreSQL refuses writes, so the audit insert is the first thing to fail. */
                await manager.query('SET TRANSACTION READ ONLY');
                await auditService.record(manager, removalFrom(id));
            })
        ).rejects.toThrow('cannot execute INSERT in a read-only transaction');

        expect(await nameOf(id)).toBe('Before');
        expect(await eventsOf(id)).toEqual([]);
    });

    it('B4. rolls back the caller’s change when the event is refused before it is written', async () => {
        const { id } = await newOrganization();

        await expect(
            dataSource.transaction(async (manager) => {
                await rename(manager, id);
                await auditService.record(manager, { ...removalFrom(id), actorId: 'not-a-uuid' });
            })
        ).rejects.toThrow('needs a UUID for actorId.');

        expect(await nameOf(id)).toBe('Before');
        expect(await eventsOf(id)).toEqual([]);
    });

    it('B5. refuses the data source’s own manager, which is in no transaction', async () => {
        const { id } = await newOrganization();

        await expect(auditService.record(dataSource.manager, removalFrom(id))).rejects.toThrow('in the transaction');

        expect(await eventsOf(id)).toEqual([]);
    });
});
