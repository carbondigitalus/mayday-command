// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import Ticket from 'src/database/ticket.entity';
import canViewTicket from 'src/utils/helpers/canViewTicket';

describe('canViewTicket', () => {
    const ticket = { id: 'ticket-1', requester: { id: 'requester-1' } } as Ticket;

    it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
        'lets a %s see any ticket, member or not',
        (role) => {
            expect(canViewTicket(ticket, { id: 'staff-1', role } as Account, undefined)).toBe(true);
        }
    );

    it('lets an organization admin see every ticket in their organization', () => {
        const admin = { id: 'admin-1', role: null } as Account;

        expect(canViewTicket(ticket, admin, AccountRole.OrganizationAdmin)).toBe(true);
    });

    it('lets an organization member see a ticket they requested', () => {
        const requester = { id: 'requester-1', role: null } as Account;

        expect(canViewTicket(ticket, requester, AccountRole.OrganizationMember)).toBe(true);
    });

    it("refuses an organization member someone else's ticket", () => {
        const member = { id: 'member-2', role: null } as Account;

        expect(canViewTicket(ticket, member, AccountRole.OrganizationMember)).toBe(false);
    });

    it("refuses an account that doesn't belong to the ticket's organization, even its own ticket", () => {
        expect(canViewTicket(ticket, { id: 'requester-1', role: null } as Account, undefined)).toBe(false);
    });
});
