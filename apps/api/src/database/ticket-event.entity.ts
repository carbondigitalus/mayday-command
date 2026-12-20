// NPM Modules
import { IsEnum, IsNotEmpty } from 'class-validator';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from 'typeorm';
import 'reflect-metadata';

// Shared Modules
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';

// Custom Modules
import Account from './account.entity';
import Ticket from './ticket.entity';

/** One change to a {@link Ticket}, for its audit trail: who changed what, from what, to what. Events are written by the
 * API whenever a ticket field changes and are never edited afterward. */
@Entity()
export default class TicketEvent {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** The ticket that changed. Column saved in db will be `ticketId`. */
    @ManyToOne(() => Ticket, (ticket) => ticket.eventList)
    @JoinColumn()
    ticket: Ticket;

    /** The account that made the change. **Null means the system made it**, not a person: the timer sweep auto-closing
     * or locking a ticket, or (in phase 2) an incoming email. Column saved in db will be `actorId`. */
    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    actor?: Account | null;

    /** What changed. Its documentation says what {@link TicketEvent.fromValue} and {@link TicketEvent.toValue} hold. */
    @Column({ type: 'enum', enum: TicketEventType })
    @IsEnum(TicketEventType)
    type: TicketEventType;

    /** The value before the change: an enum value, an ID, or a ticket tag's slug. Null when there was none, such as a
     * first assignment. */
    @Column({ type: 'varchar', nullable: true })
    fromValue?: string | null;

    /** The value after the change: an enum value, an ID, or a ticket tag's slug. Null when there is none, such as an
     * unassignment. */
    @Column({ type: 'varchar', nullable: true })
    toValue?: string | null;

    /** Timestamp the change happened. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp the event row was last updated. */
    @UpdateDateColumn()
    updatedOn: Date;
}
