// NPM Modules
import { IsBoolean, IsNotEmpty, IsString, Matches } from 'class-validator';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinTable,
    ManyToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from 'typeorm';
import 'reflect-metadata';

// Custom Modules
import slugPattern from '../utils/constants/slug';
import Account from './account.entity';

/** A team of platform staff that tickets are assigned to, such as Buildings. Teams belong to the help desk, not
 * to a customer organization, and are never deleted, only deactivated, so old tickets keep pointing at them. */
@Entity()
export default class Team {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** Display name of the team. */
    @Column()
    @IsString()
    @IsNotEmpty()
    name: string;

    /** Short unique label, such as `buildings`, that email subject triggers use to pick the team. */
    @Column({ unique: true })
    @Matches(slugPattern, {
        message: 'code can only use lowercase letters, numbers and single hyphens, such as it-support.'
    })
    @IsString()
    @IsNotEmpty()
    code: string;

    /** Whether tickets can still be assigned to the team. */
    @Column({
        type: 'boolean',
        default: true
    })
    @IsBoolean()
    isActive: boolean;

    /** Timestamp the team was created. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp the team was last updated. */
    @UpdateDateColumn()
    updatedOn: Date;

    /** The platform staff in the team. A ticket's assigned account must be one of them whenever the ticket has a
     * team. Stored in a join table, not a column here. */
    @ManyToMany(() => Account)
    @JoinTable()
    accountList?: Account[];
}
