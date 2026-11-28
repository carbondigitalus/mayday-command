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

/** A team of platform staff that tickets are assigned to, such as Buildings. Departments belong to the help desk, not
 * to a customer organization, and are never deleted, only deactivated, so old tickets keep pointing at them. */
@Entity()
export default class Department {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** Display name of the department. */
    @Column()
    @IsString()
    @IsNotEmpty()
    name: string;

    /** Short unique label, such as `buildings`, that email subject triggers use to pick the department. */
    @Column({ unique: true })
    @Matches(slugPattern, {
        message: 'code can only use lowercase letters, numbers and single hyphens, such as it-support.'
    })
    @IsString()
    @IsNotEmpty()
    code: string;

    /** Whether tickets can still be assigned to the department. */
    @Column({
        type: 'boolean',
        default: true
    })
    @IsBoolean()
    isActive: boolean;

    /** Timestamp the department was created. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp the department was last updated. */
    @UpdateDateColumn()
    updatedOn: Date;

    /** The platform staff in the department. A ticket's assigned account must be one of them whenever the ticket has a
     * department. Stored in a join table, not a column here. */
    @ManyToMany(() => Account)
    @JoinTable()
    accountList?: Account[];
}
