// NPM Modules
import { IsEnum } from 'class-validator';

// Custom Modules
import AccountActivationType from 'src/utils/enums/AccountActivationType.enum';

/** The metadata of `account.activated`. Every field an event may carry is declared here, and nothing else is
 * stored. */
export default class AccountActivatedMetadata {
    /** What kind of activation it was. */
    @IsEnum(AccountActivationType)
    activationType: AccountActivationType;
}
