// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import TicketController from 'src/ticket/ticket.controller';
import TicketService from 'src/ticket/ticket.service';
import requiresRoleKey from 'src/utils/constants/role';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

describe('TicketController', () => {
    let controller: TicketController;
    let ticketService: {
        addMessage: jest.Mock;
        create: jest.Mock;
        readAll: jest.Mock;
        readOne: jest.Mock;
        update: jest.Mock;
    };

    const account = Object.assign(new Account(), { id: 'cust-1', role: AccountRole.OrganizationMember });

    beforeEach(async () => {
        ticketService = {
            addMessage: jest.fn(),
            create: jest.fn(),
            readAll: jest.fn(),
            readOne: jest.fn(),
            update: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [TicketController],
            providers: [{ provide: TicketService, useValue: ticketService }]
        })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get(TicketController);
    });

    it.each([
        ['ticketAddMessage', TicketController.prototype.ticketAddMessage],
        ['ticketCreateOne', TicketController.prototype.ticketCreateOne],
        ['ticketReadAll', TicketController.prototype.ticketReadAll],
        ['ticketReadOne', TicketController.prototype.ticketReadOne],
        ['ticketUpdateOne', TicketController.prototype.ticketUpdateOne]
    ])('%s needs a role; the service decides which tickets that role reaches', (_name, handler) => {
        expect(Reflect.getMetadata(requiresRoleKey, handler)).toEqual({
            resourceParam: undefined,
            role: Object.values(AccountRole)
        });
    });

    it('passes each request, with its files and the signed-in account, to the service', () => {
        const data = { body: 'Leak', organizationID: 'org-1', subject: 'Leak in 4B' };

        controller.ticketCreateOne(data, [], account);
        controller.ticketReadAll({ status: TicketStatus.Open }, account);
        controller.ticketReadOne('ticket-1', account);
        controller.ticketUpdateOne('ticket-1', { status: TicketStatus.Closed }, account);
        controller.ticketAddMessage('ticket-1', { body: 'Thanks' }, [], account);

        expect(ticketService.create).toHaveBeenCalledWith(data, [], account);
        expect(ticketService.readAll).toHaveBeenCalledWith({ status: TicketStatus.Open }, account);
        expect(ticketService.readOne).toHaveBeenCalledWith('ticket-1', account);
        expect(ticketService.update).toHaveBeenCalledWith('ticket-1', { status: TicketStatus.Closed }, account);
        expect(ticketService.addMessage).toHaveBeenCalledWith('ticket-1', { body: 'Thanks' }, [], account);
    });
});
