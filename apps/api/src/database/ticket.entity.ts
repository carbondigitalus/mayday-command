// NPM Modules
import { IsDate, IsEnum, IsInt, IsNotEmpty, IsString } from 'class-validator';
import {
    Column,
    CreateDateColumn,
    Entity,
    Generated,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from 'typeorm';
import 'reflect-metadata';

// Shared Modules
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import TicketChannel from '../utils/enums/TicketChannel.enum';
import Account from './account.entity';
import Department from './department.entity';
import Organization from './organization.entity';
import Tag from './tag.entity';
import TicketEvent from './ticket-event.entity';
import TicketMessage from './ticket-message.entity';

/** A support request from a customer {@link Organization}. Replies live in `TicketMessage` and the audit trail of
 * field changes in `TicketEvent`. */
@Entity()
export default class Ticket {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** The number people use to refer to the ticket, such as `1042`. Assigned by the database, so it never repeats or
     * races. Any prefix is display-only and never stored here. */
    @Column({ unique: true })
    @Generated('increment')
    @IsInt()
    number: number;

    /** Short summary of the request. */
    @Column()
    @IsString()
    @IsNotEmpty()
    subject: string;

    /** Where the ticket is in its workflow. */
    @Column({
        type: 'enum',
        enum: TicketStatus,
        default: TicketStatus.Open
    })
    @IsEnum(TicketStatus)
    status: TicketStatus;

    /** How urgently the ticket needs attention. */
    @Column({
        type: 'enum',
        enum: TicketPriority,
        default: TicketPriority.Normal
    })
    @IsEnum(TicketPriority)
    priority: TicketPriority;

    /** What kind of request the ticket is. */
    @Column({
        type: 'enum',
        enum: TicketType,
        default: TicketType.General
    })
    @IsEnum(TicketType)
    type: TicketType;

    /** The customer organization the ticket belongs to. Column saved in db will be `organizationId`. */
    @ManyToOne(() => Organization)
    @JoinColumn()
    organization: Organization;

    /** The customer account the ticket is for. Column saved in db will be `requesterId`. */
    @ManyToOne(() => Account)
    @JoinColumn()
    requester: Account;

    /** The account that created the ticket: the requester, or an agent creating it on someone's behalf. Column saved in
     * db will be `createdById`. */
    @ManyToOne(() => Account)
    @JoinColumn()
    createdBy: Account;

    /** The department working the ticket. Null while unassigned. Column saved in db will be `assignedDepartmentId`. */
    @ManyToOne(() => Department, { nullable: true })
    @JoinColumn()
    assignedDepartment?: Department | null;

    /** The platform admin or agent working the ticket. Null while unassigned. When {@link Ticket.assignedDepartment} is
     * set, this must be one of its members. Column saved in db will be `assignedAccountId`. */
    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    assignedAccount?: Account | null;

    /** Staff-only tags for filtering. Stored in a join table, not a column here. Deleting a {@link Tag} removes its
     * rows from the join table, so it drops off every ticket. */
    @ManyToMany(() => Tag)
    @JoinTable()
    tagList?: Tag[];

    /** How the ticket was created. */
    @Column({
        type: 'enum',
        enum: TicketChannel,
        default: TicketChannel.Web
    })
    @IsEnum(TicketChannel)
    channel: TicketChannel;

    /** Timestamp the ticket was created. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp of the ticket's last activity. Touched whenever a message or event is added, not only when a column on
     * this row changes. */
    @UpdateDateColumn()
    updatedOn: Date;

    /** Timestamp {@link Ticket.status} last changed. The timer sweep counts from it to auto-close resolved and pending
     * tickets and to lock closed ones. */
    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    @IsDate()
    statusChangedOn: Date;

    /** The ticket's replies, oldest first when loaded. Stored on `TicketMessage`, not a column here. */
    @OneToMany(() => TicketMessage, (message) => message.ticket)
    messageList?: TicketMessage[];

    /** The ticket's audit trail, oldest first when loaded. Stored on `TicketEvent`, not a column here. */
    @OneToMany(() => TicketEvent, (event) => event.ticket)
    eventList?: TicketEvent[];
}
