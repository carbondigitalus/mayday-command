// NPM Modules
import { randomUUID } from 'crypto';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

// Custom Modules
import createIntegrationApp, { IntegrationApp } from './support/app';
import Account from 'src/database/account.entity';
import AuditEvent from 'src/database/audit-event.entity';
import Organization from 'src/database/organization.entity';

/** The message the table's trigger raises, which every refusal below carries. */
const refusal = /audit_event is append-only/;

/** The audit table is built by a migration, with triggers that `synchronize` can't make, so these tests read the real
 * table in a real PostgreSQL and try to change it. */
describe('audit event table', () => {
    let dataSource: DataSource;
    let harness: IntegrationApp;

    /** Writes an event the way the later audit service will, straight into the table.
     * @returns The new event's ID. */
    async function insertEvent(values: Partial<AuditEvent> = {}): Promise<string> {
        const [{ id }] = await dataSource.query(
            `INSERT INTO "audit_event" ("type", "actorId", "affectedAccountId", "organizationId", "metadata")
             VALUES ($1, $2, $3, $4, $5) RETURNING "id"`,
            [
                values.type ?? 'test.event',
                values.actorId ?? randomUUID(),
                values.affectedAccountId ?? randomUUID(),
                values.organizationId ?? null,
                JSON.stringify(values.metadata ?? { reason: 'test' })
            ]
        );

        return id;
    }

    beforeAll(async () => {
        harness = await createIntegrationApp();
        dataSource = harness.app.get(DataSource);
    });

    afterAll(async () => {
        await harness.close();
    });

    it('A1. is made by the migration, not by synchronize', async () => {
        const [{ count }] = await dataSource.query(
            `SELECT count(*)::int AS count FROM "migrations" WHERE "name" = 'CreateAuditEvent1797854400000'`
        );
        const triggers = await dataSource.query(
            `SELECT tgname FROM pg_trigger WHERE tgrelid = '"audit_event"'::regclass AND NOT tgisinternal ORDER BY tgname`
        );

        expect(count).toBe(1);
        expect(triggers.map(({ tgname }: { tgname: string }) => tgname)).toEqual([
            'audit_event_refuse_truncate',
            'audit_event_refuse_update_delete'
        ]);
    });

    it('A2. stores the event, with its metadata, an optional organization and a timestamp', async () => {
        const actorId = randomUUID();
        const affectedAccountId = randomUUID();
        const organizationId = randomUUID();
        const withOrganization = await insertEvent({
            actorId,
            affectedAccountId,
            metadata: { role: 'Agent' },
            organizationId,
            type: 'organization.membership.removed'
        });
        const withoutOrganization = await insertEvent({ metadata: undefined });
        const repository = dataSource.getRepository(AuditEvent);
        const first = await repository.findOneByOrFail({ id: withOrganization });
        const second = await repository.findOneByOrFail({ id: withoutOrganization });

        expect(first).toEqual({
            actorId,
            affectedAccountId,
            createdOn: expect.any(Date),
            id: withOrganization,
            metadata: { role: 'Agent' },
            organizationId,
            type: 'organization.membership.removed'
        });
        expect(second.organizationId).toBeNull();
        expect(second.metadata).toEqual({ reason: 'test' });
    });

    it('A3. defaults the metadata to an empty object', async () => {
        const [{ metadata }] = await dataSource.query(
            `INSERT INTO "audit_event" ("type", "actorId", "affectedAccountId") VALUES ('test.event', $1, $2) RETURNING "metadata"`,
            [randomUUID(), randomUUID()]
        );

        expect(metadata).toEqual({});
    });

    it('A4. refuses to update an event', async () => {
        const id = await insertEvent();

        await expect(
            dataSource.query(`UPDATE "audit_event" SET "type" = 'changed' WHERE "id" = $1`, [id])
        ).rejects.toThrow(refusal);
        await expect(dataSource.query(`UPDATE "audit_event" SET "type" = 'changed'`)).rejects.toThrow(refusal);

        const [{ type }] = await dataSource.query(`SELECT "type" FROM "audit_event" WHERE "id" = $1`, [id]);

        expect(type).toBe('test.event');
    });

    it('A5. refuses to delete an event', async () => {
        const id = await insertEvent();

        await expect(dataSource.query(`DELETE FROM "audit_event" WHERE "id" = $1`, [id])).rejects.toThrow(refusal);
        await expect(dataSource.query(`DELETE FROM "audit_event"`)).rejects.toThrow(refusal);

        const rows = await dataSource.query(`SELECT 1 FROM "audit_event" WHERE "id" = $1`, [id]);

        expect(rows).toHaveLength(1);
    });

    it('A6. refuses to truncate the table, with or without CASCADE', async () => {
        const id = await insertEvent();

        await expect(dataSource.query(`TRUNCATE TABLE "audit_event"`)).rejects.toThrow(refusal);
        await expect(dataSource.query(`TRUNCATE TABLE "audit_event" RESTART IDENTITY CASCADE`)).rejects.toThrow(
            refusal
        );

        const rows = await dataSource.query(`SELECT 1 FROM "audit_event" WHERE "id" = $1`, [id]);

        expect(rows).toHaveLength(1);
    });

    it('A7. would allow all three if the triggers were gone, so A4 to A6 prove the triggers and nothing else', async () => {
        const id = await insertEvent();
        const runner = dataSource.createQueryRunner();

        await runner.startTransaction();

        try {
            await runner.query(`DROP TRIGGER "audit_event_refuse_update_delete" ON "audit_event"`);
            await runner.query(`DROP TRIGGER "audit_event_refuse_truncate" ON "audit_event"`);
            await runner.query(`UPDATE "audit_event" SET "type" = 'changed' WHERE "id" = $1`, [id]);
            await runner.query(`DELETE FROM "audit_event" WHERE "id" = $1`, [id]);
            await expect(runner.query(`TRUNCATE TABLE "audit_event"`)).resolves.toBeDefined();
        } finally {
            await runner.rollbackTransaction();
            await runner.release();
        }

        const rows = await dataSource.query(`SELECT "type" FROM "audit_event" WHERE "id" = $1`, [id]);

        expect(rows).toEqual([{ type: 'test.event' }]);
    });

    it('A8. keeps the event when the account and the organization it names are deleted', async () => {
        const account = await harness.app.get<Repository<Account>>(getRepositoryToken(Account)).save({
            email: 'audited.person@example.com',
            firstName: 'Audited',
            lastName: 'Person',
            password: 'Correct-Horse-9-Battery'
        });
        const organization = await harness.app
            .get<Repository<Organization>>(getRepositoryToken(Organization))
            .save({ name: 'Audited Organization' });
        const id = await insertEvent({
            actorId: account.id,
            affectedAccountId: account.id,
            organizationId: organization.id
        });

        await dataSource.query(`DELETE FROM "organization" WHERE "id" = $1`, [organization.id]);
        await dataSource.query(`DELETE FROM "account" WHERE "id" = $1`, [account.id]);

        const rows = await dataSource.query(`SELECT * FROM "audit_event" WHERE "id" = $1`, [id]);

        expect(rows).toHaveLength(1);
        expect(rows[0]).toMatchObject({
            actorId: account.id,
            affectedAccountId: account.id,
            organizationId: organization.id
        });
    });

    it('A9. has no foreign keys, so nothing cascades into it or blocks a deletion', async () => {
        const constraints = await dataSource.query(
            `SELECT conname FROM pg_constraint WHERE conrelid = '"audit_event"'::regclass AND contype = 'f'`
        );

        expect(constraints).toEqual([]);
    });

    it('A10. indexes the lookups by organization and by affected account, oldest first', async () => {
        const indexes = await dataSource.query(
            `SELECT indexdef FROM pg_indexes WHERE tablename = 'audit_event' AND indexname <> 'PK_audit_event_id' ORDER BY indexname`
        );

        expect(indexes.map(({ indexdef }: { indexdef: string }) => indexdef.replace(/^.* USING /, ''))).toEqual([
            'btree ("affectedAccountId", "createdOn")',
            'btree ("organizationId", "createdOn")'
        ]);
    });

    it('A11. survives the harness reset, which empties every other table', async () => {
        const id = await insertEvent();

        await harness.reset();

        const rows = await dataSource.query(`SELECT 1 FROM "audit_event" WHERE "id" = $1`, [id]);

        expect(rows).toHaveLength(1);
    });
});
