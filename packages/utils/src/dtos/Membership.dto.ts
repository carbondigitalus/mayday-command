// NPM Modules
import { IsEnum, IsNotEmpty } from 'class-validator';
import 'reflect-metadata';

// Custom Modules
import Account from './Account.dto';
import Organization from './Organization.dto';
import AccountRole from '../enums/AccountRole.enum';

/** One account's place in one organization, and the role it holds there. Which of `account` and `organization` is
 * filled depends on which side it was read from. */
export default class Membership {
    @IsNotEmpty()
    id?: string;

    account?: Account;
    organization?: Organization;

    /** The member's role in this organization: an organization role. */
    @IsEnum(AccountRole)
    role: AccountRole;

    createdOn?: Date;
    updatedOn?: Date;
}
