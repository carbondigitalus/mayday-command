// NPM Modules
import { IsNotEmpty } from 'class-validator';
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import 'reflect-metadata';

/** One entry in the audit history: who did what to whose access, and when. Events are written by the API and never
 * changed afterward: the database refuses every update, delete and truncate on the table.
 *
 * The three IDs are plain UUIDs with no foreign keys, so deleting an account or an organization never changes or
 * blocks the history, and the old IDs stay readable.
 *
 * The migration `CreateAuditEvent1797854400000` creates the table, its triggers and its indexes, so `synchronize` is
 * off for this entity. Change the table with a new migration, and update the decorators here to match. */
@Entity({ synchronize: false })
@Index(['affectedAccountId', 'createdOn'])
@Index(['organizationId', 'createdOn'])
export default class AuditEvent {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** What happened, such as `organization.membership.removed`. A string, not an enum, so a new kind of event never
     * needs a migration. */
    @Column({ type: 'varchar' })
    type: string;

    /** The account that made the change. */
    @Column({ type: 'uuid' })
    actorId: string;

    /** The account whose access changed. */
    @Column({ type: 'uuid' })
    affectedAccountId: string;

    /** The organization the change was made in. Null when the event has no organization. */
    @Column({ nullable: true, type: 'uuid' })
    organizationId?: string | null;

    /** The details that belong to this type of event. Never holds a secret. */
    @Column({ default: () => `'{}'`, type: 'jsonb' })
    metadata: Record<string, unknown>;

    /** Timestamp the event happened. */
    @CreateDateColumn({ type: 'timestamptz' })
    createdOn: Date;
}
