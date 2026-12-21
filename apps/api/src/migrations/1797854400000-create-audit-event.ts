// NPM Modules
import { MigrationInterface, QueryRunner } from 'typeorm';

/** Creates `audit_event`, the audit history, and makes it append-only.
 *
 * - The three ID columns are plain UUIDs with no foreign keys, so deleting an account or an organization never
 *   cascades into the history and never fails because of it.
 * - A row trigger refuses every `UPDATE` and `DELETE`, and a statement trigger refuses `TRUNCATE`. Triggers apply to
 *   the table's owner as well, which a `REVOKE` would not, and the API usually connects as the owner. Inserts are
 *   allowed. Only a database superuser or the owner can drop a trigger, which is the operator's to guard.
 * - The two indexes serve the lookups the history is read by: one organization's events, and one account's, in time
 *   order. */
export default class CreateAuditEvent1797854400000 implements MigrationInterface {
    name = 'CreateAuditEvent1797854400000';

    /** Drops the table, its triggers and its function. Dropping a table is not blocked by the triggers, so this
     * deletes the history. */
    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "audit_event"`);
        await queryRunner.query(`DROP FUNCTION "audit_event_refuse_change"()`);
    }

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "audit_event" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "type" character varying NOT NULL,
                "actorId" uuid NOT NULL,
                "affectedAccountId" uuid NOT NULL,
                "organizationId" uuid,
                "metadata" jsonb NOT NULL DEFAULT '{}',
                "createdOn" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_audit_event_id" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(
            `CREATE INDEX "IDX_audit_event_organizationId_createdOn" ON "audit_event" ("organizationId", "createdOn")`
        );
        await queryRunner.query(
            `CREATE INDEX "IDX_audit_event_affectedAccountId_createdOn" ON "audit_event" ("affectedAccountId", "createdOn")`
        );
        await queryRunner.query(`
            CREATE OR REPLACE FUNCTION "audit_event_refuse_change"() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'audit_event is append-only: % is not allowed', TG_OP
                    USING ERRCODE = 'restrict_violation';
            END;
            $$
        `);
        await queryRunner.query(`
            CREATE TRIGGER "audit_event_refuse_update_delete"
            BEFORE UPDATE OR DELETE ON "audit_event"
            FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()
        `);
        await queryRunner.query(`
            CREATE TRIGGER "audit_event_refuse_truncate"
            BEFORE TRUNCATE ON "audit_event"
            FOR EACH STATEMENT EXECUTE FUNCTION "audit_event_refuse_change"()
        `);
    }
}
