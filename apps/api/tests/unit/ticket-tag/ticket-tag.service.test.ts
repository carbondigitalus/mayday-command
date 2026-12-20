// NPM Modules
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';

// Custom Modules
import TicketTag from 'src/database/ticket-tag.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';
import TicketTagService from 'src/ticket-tag/ticket-tag.service';

describe('TicketTagService', () => {
    let service: TicketTagService;
    let ticketTagRepository: {
        create: jest.Mock;
        delete: jest.Mock;
        find: jest.Mock;
        findOne: jest.Mock;
        manager: { createQueryBuilder: jest.Mock };
        preload: jest.Mock;
        save: jest.Mock;
    };

    /** The ticket count query, which returns whatever `getRawMany` is given. */
    const query = {
        addSelect: jest.fn().mockReturnThis(),
        getRawMany: jest.fn(),
        groupBy: jest.fn().mockReturnThis(),
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis()
    };

    const ticketTag = Object.assign(new TicketTag(), { id: 'ticket-tag-1', label: 'Needs parts', slug: 'needs-parts' });

    beforeEach(async () => {
        jest.clearAllMocks();
        query.getRawMany.mockResolvedValue([]);
        ticketTagRepository = {
            create: jest.fn((data: Partial<TicketTag>) => data),
            delete: jest.fn(),
            find: jest.fn().mockResolvedValue([ticketTag]),
            findOne: jest.fn().mockResolvedValue(ticketTag),
            manager: { createQueryBuilder: jest.fn().mockReturnValue(query) },
            preload: jest.fn((data: Partial<TicketTag>) => Promise.resolve({ ...ticketTag, ...data })),
            save: jest.fn((data: Partial<TicketTag>) => Promise.resolve({ id: 'ticket-tag-9', ...data }))
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TicketTagService,
                { provide: getRepositoryToken(TicketTag), useValue: ticketTagRepository },
                { provide: LoggerService, useValue: { debug: jest.fn(), warn: jest.fn() } }
            ]
        }).compile();

        service = module.get(TicketTagService);
    });

    it('creates a ticket tag from only its slug and label', async () => {
        await service.create({ label: 'Billing', slug: 'billing' });

        expect(ticketTagRepository.create).toHaveBeenCalledWith({ label: 'Billing', slug: 'billing' });
    });

    it('deletes a ticket tag for good, leaving the join rows to the database cascade', async () => {
        await expect(service.delete('ticket-tag-1')).resolves.toEqual({ status: 'success' });

        expect(ticketTagRepository.delete).toHaveBeenCalledWith('ticket-tag-1');
    });

    it('returns 404 when deleting a missing ticket tag, and deletes nothing', async () => {
        ticketTagRepository.findOne.mockResolvedValue(null);

        await expect(service.delete('ticket-tag-9')).rejects.toThrow(new NotFoundException('Ticket tag not found.'));
        expect(ticketTagRepository.delete).not.toHaveBeenCalled();
    });

    it('lists every ticket tag by label, with its ticket count', async () => {
        const unused = Object.assign(new TicketTag(), { id: 'ticket-tag-2', label: 'Unused', slug: 'unused' });
        ticketTagRepository.find.mockResolvedValue([ticketTag, unused]);
        query.getRawMany.mockResolvedValue([{ ticketTagID: 'ticket-tag-1', ticketCount: '4' }]);

        await expect(service.readAll()).resolves.toEqual([
            { ...ticketTag, ticketCount: 4 },
            { ...unused, ticketCount: 0 }
        ]);

        expect(ticketTagRepository.find).toHaveBeenCalledWith({ order: { label: 'ASC' } });
        expect(ticketTagRepository.manager.createQueryBuilder).toHaveBeenCalledWith(Ticket, 'ticket');
        expect(query.innerJoin).toHaveBeenCalledWith('ticket.ticketTagList', 'ticketTag');
        expect(query.where).not.toHaveBeenCalled();
    });

    it.each([
        [[{ ticketTagID: 'ticket-tag-1', ticketCount: '2' }], 2],
        [[], 0]
    ])('reads one ticket tag, counting only its tickets', async (rowList, ticketCount) => {
        query.getRawMany.mockResolvedValue(rowList);

        await expect(service.readOne('ticket-tag-1')).resolves.toEqual({ ...ticketTag, ticketCount });

        expect(query.where).toHaveBeenCalledWith('ticketTag.id = :ticketTagID', { ticketTagID: 'ticket-tag-1' });
    });

    it('returns 404 when reading a missing ticket tag', async () => {
        ticketTagRepository.findOne.mockResolvedValue(null);

        await expect(service.readOne('ticket-tag-9')).rejects.toThrow(new NotFoundException('Ticket tag not found.'));
    });

    it('updates a ticket tag, never letting the body change which ticket tag', async () => {
        await service.update('ticket-tag-1', { label: 'Parts needed' });

        expect(ticketTagRepository.preload).toHaveBeenCalledWith({ id: 'ticket-tag-1', label: 'Parts needed' });
    });

    it('returns 404 when updating a missing ticket tag', async () => {
        ticketTagRepository.preload.mockResolvedValue(undefined);

        await expect(service.update('ticket-tag-9', { label: 'X' })).rejects.toThrow(NotFoundException);
    });
});
