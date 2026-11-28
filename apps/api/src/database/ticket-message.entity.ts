// NPM Modules
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from 'typeorm';
import 'reflect-metadata';

// Custom Modules
import Account from './account.entity';
import Asset from './asset.entity';
import Ticket from './ticket.entity';

/** One reply on a {@link Ticket}, from a customer or from staff. Field changes on the ticket aren't messages; they're
 * recorded as `TicketEvent`s, and the ticket's timeline merges the two. */
@Entity()
export default class TicketMessage {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** The ticket this message belongs to. Column saved in db will be `ticketId`. */
    @ManyToOne(() => Ticket, (ticket) => ticket.messageList)
    @JoinColumn()
    ticket: Ticket;

    /** The account that wrote the message. Column saved in db will be `authorId`. */
    @ManyToOne(() => Account)
    @JoinColumn()
    author: Account;

    /** The message text. */
    @Column({ type: 'text' })
    @IsString()
    @IsNotEmpty()
    body: string;

    /** Whether this is an internal note. Internal notes, and their attachments, are only ever shown to platform staff. */
    @Column({
        type: 'boolean',
        default: false
    })
    @IsBoolean()
    isInternal: boolean;

    /** Files attached to the message, up to five. Stored in a join table, not a column here. */
    @ManyToMany(() => Asset)
    @JoinTable()
    attachmentList?: Asset[];

    /** Timestamp the message was created. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp the message was last updated. */
    @UpdateDateColumn()
    updatedOn: Date;
}
