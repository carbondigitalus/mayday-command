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
            expect(canViewTicket(ticket, { id: 'staff-1', role } as Account, false)).toBe(true);
        }
    );

    it('lets an organization admin see every ticket in their organization', () => {
        const admin = { id: 'admin-1', role: AccountRole.OrganizationAdmin } as Account;

        expect(canViewTicket(ticket, admin, true)).toBe(true);
    });

    it('lets an organization member see a ticket they requested', () => {
        const requester = { id: 'requester-1', role: AccountRole.OrganizationMember } as Account;

        expect(canViewTicket(ticket, requester, true)).toBe(true);
    });

    it("refuses an organization member someone else's ticket", () => {
        const member = { id: 'member-2', role: AccountRole.OrganizationMember } as Account;

        expect(canViewTicket(ticket, member, true)).toBe(false);
    });

    it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember])(
        "refuses a %s who no longer belongs to the ticket's organization, even their own ticket",
        (role) => {
            expect(canViewTicket(ticket, { id: 'requester-1', role } as Account, false)).toBe(false);
        }
    );

    it('refuses an account with no role', () => {
        expect(canViewTicket(ticket, { id: 'requester-1', role: null } as Account, true)).toBe(false);
    });
});
