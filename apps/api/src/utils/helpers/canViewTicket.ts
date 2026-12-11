// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import Ticket from 'src/database/ticket.entity';

/** Whether `account` may see `ticket`. Platform admins and agents see every ticket. Anyone else must belong to the
 * ticket's organization: the caller looks up their role there and passes it as `membershipRole`. Organization admins
 * then see all of its tickets, and organization members only the ones they requested. Whether internal notes are
 * shown is a separate check; this only decides the ticket. `ticket.requester` must be loaded. */
export default function canViewTicket(
    ticket: Ticket,
    account: Account,
    membershipRole: AccountRole | null | undefined
): boolean {
    if (account.role && platformRoles.includes(account.role)) {
        return true;
    }

    if (!membershipRole) {
        return false;
    }

    return membershipRole === AccountRole.OrganizationAdmin || ticket.requester.id === account.id;
}
