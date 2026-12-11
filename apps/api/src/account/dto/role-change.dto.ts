// NPM Modules
import { IsIn } from 'class-validator';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** The body of `PATCH /account/admin/:accountID/role`. */
export default class AccountRoleChangeDTO {
    /** The account's new platform role, or `null` to remove it. */
    @IsIn([...platformRoles, null])
    role: AccountRole | null;
}
