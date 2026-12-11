// NPM Modules
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import 'reflect-metadata';

// Custom Modules
import Asset from './Asset.dto';
import Membership from './Membership.dto';

/** A customer organization. Accounts belong to it through a {@link Membership}. */
export default class Organization {
    @IsNotEmpty()
    id?: string;

    @IsString()
    @IsNotEmpty()
    name?: string;

    /** The organization's logo, or null until one is uploaded. */
    logo?: Asset | null;

    @IsBoolean()
    isActive?: boolean;

    createdOn?: Date;
    updatedOn?: Date;

    /** Every membership of this organization. */
    membershipList?: Membership[];
}
