// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import Ticket from 'src/database/ticket.entity';

/** Whether `account` may see `ticket`. Platform admins and agents see every ticket. Anyone else must belong to the
 * ticket's organization, which the caller looks up and passes as `isOrganizationMember`: organization admins then see
 * all of its tickets, and organization members only the ones they requested. An account with no role sees none.
 * Whether internal notes are shown is a separate check; this only decides the ticket. `ticket.requester` must be
 * loaded. */
export default function canViewTicket(ticket: Ticket, account: Account, isOrganizationMember: boolean): boolean {
    if (!account.role) {
        return false;
    }

    if (platformRoles.includes(account.role)) {
        return true;
    }

    if (!isOrganizationMember) {
        return false;
    }

    return account.role === AccountRole.OrganizationAdmin || ticket.requester.id === account.id;
}
