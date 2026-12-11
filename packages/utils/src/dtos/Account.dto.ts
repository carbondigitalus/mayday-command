// NPM Modules
import { IsBoolean, IsDate, IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import 'reflect-metadata';

// Custom Modules
import Membership from './Membership.dto';
import AccountRole from '../enums/AccountRole.enum';
import AccountVerifications from '../interfaces/AccountVerifications.interface';

export default class Account {
    @IsNotEmpty()
    id: string;

    @IsString()
    firstName?: string;

    @IsString()
    lastName?: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsBoolean()
    isActive: boolean;

    /** The account's platform role. Null for customers, whose roles are on their memberships. */
    @IsEnum(AccountRole)
    role?: AccountRole | null;

    @IsString()
    password: string;

    @IsDate()
    passwordChangedAt?: Date;

    @IsString()
    passwordResetToken?: string;

    /** When the account last passed 2FA, or verified its email. Drives the 30-day login re-check. */
    @IsDate()
    lastMFAValidatedAt?: Date;

    verifications?: AccountVerifications;

    createdOn?: Date;
    updatedOn?: Date;

    /** The account's place in each organization it belongs to, with its role there. */
    membershipList?: Membership[];
}
