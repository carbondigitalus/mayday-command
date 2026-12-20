// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import TicketTagController from 'src/ticket-tag/ticket-tag.controller';
import TicketTagService from 'src/ticket-tag/ticket-tag.service';
import requiresRoleKey from 'src/utils/constants/role';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

describe('TicketTagController', () => {
    let controller: TicketTagController;
    let ticketTagService: {
        create: jest.Mock;
        delete: jest.Mock;
        readAll: jest.Mock;
        readOne: jest.Mock;
        update: jest.Mock;
    };

    beforeEach(async () => {
        ticketTagService = {
            create: jest.fn(),
            delete: jest.fn(),
            readAll: jest.fn(),
            readOne: jest.fn(),
            update: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [TicketTagController],
            providers: [{ provide: TicketTagService, useValue: ticketTagService }]
        })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get(TicketTagController);
    });

    it.each([
        ['ticketTagCreateOne', TicketTagController.prototype.ticketTagCreateOne],
        ['ticketTagDeleteOne', TicketTagController.prototype.ticketTagDeleteOne],
        ['ticketTagReadAll', TicketTagController.prototype.ticketTagReadAll],
        ['ticketTagReadOne', TicketTagController.prototype.ticketTagReadOne],
        ['ticketTagUpdateOne', TicketTagController.prototype.ticketTagUpdateOne]
    ])('%s is for platform admins and agents, on the route itself where RolesGuard reads it', (_name, handler) => {
        expect(Reflect.getMetadata(requiresRoleKey, handler)).toEqual({
            resourceParam: undefined,
            role: [AccountRole.PlatformAdmin, AccountRole.PlatformAgent]
        });
    });

    it('passes each request to the service', () => {
        controller.ticketTagCreateOne({ label: 'Billing', slug: 'billing' });
        controller.ticketTagDeleteOne('ticket-tag-1');
        controller.ticketTagReadAll();
        controller.ticketTagReadOne('ticket-tag-1');
        controller.ticketTagUpdateOne('ticket-tag-1', { label: 'Invoices' });

        expect(ticketTagService.create).toHaveBeenCalledWith({ label: 'Billing', slug: 'billing' });
        expect(ticketTagService.delete).toHaveBeenCalledWith('ticket-tag-1');
        expect(ticketTagService.readAll).toHaveBeenCalled();
        expect(ticketTagService.readOne).toHaveBeenCalledWith('ticket-tag-1');
        expect(ticketTagService.update).toHaveBeenCalledWith('ticket-tag-1', { label: 'Invoices' });
    });
});
