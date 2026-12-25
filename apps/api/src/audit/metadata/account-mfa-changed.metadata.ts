// NPM Modules
import { IsEnum, IsOptional } from 'class-validator';

// Shared Modules
import MFAMethod from '@mayday-command/utils/enums/MFAMethod.enum';

// Custom Modules
import MFAOperation from 'src/utils/enums/MFAOperation.enum';

/** The metadata of `account.mfa.changed`. Every field an event may carry is declared here, and nothing else is
 * stored, so a verification code, recovery credential or factor secret can never be recorded. */
export default class AccountMFAChangedMetadata {
    /** The factor the operation concerns. Absent when it concerns all of the account's 2FA. */
    @IsEnum(MFAMethod)
    @IsOptional()
    method?: MFAMethod;

    /** What was done. */
    @IsEnum(MFAOperation)
    operation: MFAOperation;
}
