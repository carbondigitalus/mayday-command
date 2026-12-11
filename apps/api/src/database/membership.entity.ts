// NPM Modules
import { IsEnum } from 'class-validator';
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from 'typeorm';
import 'reflect-metadata';

// Shared Modules
import { organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import Account from './account.entity';
import Organization from './organization.entity';

/** One account's place in one organization, and the role it holds there. A role held in one organization gives
 * nothing in another. An account belongs to an organization at most once. */
@Entity()
@Unique(['account', 'organization'])
export default class Membership {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /** The member. Column saved in db will be `accountId`. */
    @ManyToOne(() => Account, (account) => account.membershipList, { nullable: false, onDelete: 'CASCADE' })
    account: Account;

    /** The organization they belong to. Column saved in db will be `organizationId`. */
    @ManyToOne(() => Organization, (organization) => organization.membershipList, {
        nullable: false,
        onDelete: 'CASCADE'
    })
    organization: Organization;

    /** The member's role in this organization: always one of {@link organizationRoles}. */
    @Column({ type: 'enum', enum: organizationRoles })
    @IsEnum(AccountRole)
    role: AccountRole;

    /** Timestamp the account joined the organization. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp the membership was last updated. */
    @UpdateDateColumn()
    updatedOn: Date;
}
