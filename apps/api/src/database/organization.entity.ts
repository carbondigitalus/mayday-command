// NPM Modules
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from 'typeorm';
import 'reflect-metadata';

// Custom Modules
import Asset from './asset.entity';
import Membership from './membership.entity';

/** A customer organization. Accounts belong to it through a {@link Membership}. */
@Entity()
export default class Organization {
    /** Primary key. */
    @PrimaryGeneratedColumn('uuid')
    @IsNotEmpty()
    id: string;

    /** Display name of the organization. */
    @Column()
    @IsString()
    @IsNotEmpty()
    name: string;

    /** The organization's logo, an uploaded {@link Asset}. Clients fetch it through `GET /asset/:assetID`. Null until
     * one is uploaded. Column saved in db will be `logoId`. */
    @ManyToOne(() => Asset, { nullable: true })
    @JoinColumn()
    logo?: Asset | null;

    /** Whether the organization is active on the platform. */
    @Column({
        type: 'boolean',
        default: true
    })
    @IsBoolean()
    isActive: boolean;

    /** Timestamp the organization was created. */
    @CreateDateColumn()
    createdOn: Date;

    /** Timestamp the organization was last updated. */
    @UpdateDateColumn()
    updatedOn: Date;

    /** Every membership of this organization. */
    @OneToMany(() => Membership, (membership) => membership.organization)
    membershipList?: Membership[];
}
