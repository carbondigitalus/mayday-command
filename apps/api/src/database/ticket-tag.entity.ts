// NPM Modules
import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import 'reflect-metadata';

// Custom Modules
import slugPattern from '../utils/constants/slug';

/** A staff-only label for filtering tickets. Customers never see ticket tags. Deleting one removes it from every
 * ticket, and ticket history keeps its {@link TicketTag.slug}, not its ID, so old entries still say which ticket tag it
 * was. */
@Entity()
export default class TicketTag {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** Short unique identifier, such as `billing`. Saved in ticket history when the ticket tag is added or removed. */
    @Column({ unique: true })
    @Matches(slugPattern, {
        message: 'slug can only use lowercase letters, numbers and single hyphens, such as needs-parts.'
    })
    @IsString()
    @IsNotEmpty()
    slug: string;

    /** Display text for the ticket tag. */
    @Column()
    @IsString()
    @IsNotEmpty()
    label: string;

    /** Timestamp the ticket tag was created. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp the ticket tag was last updated. */
    @UpdateDateColumn()
    updatedOn: Date;
}
