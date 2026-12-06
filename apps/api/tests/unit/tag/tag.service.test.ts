// NPM Modules
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';

// Custom Modules
import Tag from 'src/database/tag.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';
import TagService from 'src/tag/tag.service';

describe('TagService', () => {
    let service: TagService;
    let tagRepository: {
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

    const tag = Object.assign(new Tag(), { id: 'tag-1', label: 'Needs parts', slug: 'needs-parts' });

    beforeEach(async () => {
        jest.clearAllMocks();
        query.getRawMany.mockResolvedValue([]);
        tagRepository = {
            create: jest.fn((data: Partial<Tag>) => data),
            delete: jest.fn(),
            find: jest.fn().mockResolvedValue([tag]),
            findOne: jest.fn().mockResolvedValue(tag),
            manager: { createQueryBuilder: jest.fn().mockReturnValue(query) },
            preload: jest.fn((data: Partial<Tag>) => Promise.resolve({ ...tag, ...data })),
            save: jest.fn((data: Partial<Tag>) => Promise.resolve({ id: 'tag-9', ...data }))
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TagService,
                { provide: getRepositoryToken(Tag), useValue: tagRepository },
                { provide: LoggerService, useValue: { debug: jest.fn(), warn: jest.fn() } }
            ]
        }).compile();

        service = module.get(TagService);
    });

    it('creates a tag from only its slug and label', async () => {
        await service.create({ label: 'Billing', slug: 'billing' });

        expect(tagRepository.create).toHaveBeenCalledWith({ label: 'Billing', slug: 'billing' });
    });

    it('deletes a tag for good, leaving the join rows to the database cascade', async () => {
        await expect(service.delete('tag-1')).resolves.toEqual({ status: 'success' });

        expect(tagRepository.delete).toHaveBeenCalledWith('tag-1');
    });

    it('returns 404 when deleting a missing tag, and deletes nothing', async () => {
        tagRepository.findOne.mockResolvedValue(null);

        await expect(service.delete('tag-9')).rejects.toThrow(new NotFoundException('Tag not found.'));
        expect(tagRepository.delete).not.toHaveBeenCalled();
    });

    it('lists every tag by label, with its ticket count', async () => {
        const unused = Object.assign(new Tag(), { id: 'tag-2', label: 'Unused', slug: 'unused' });
        tagRepository.find.mockResolvedValue([tag, unused]);
        query.getRawMany.mockResolvedValue([{ tagID: 'tag-1', ticketCount: '4' }]);

        await expect(service.readAll()).resolves.toEqual([
            { ...tag, ticketCount: 4 },
            { ...unused, ticketCount: 0 }
        ]);

        expect(tagRepository.find).toHaveBeenCalledWith({ order: { label: 'ASC' } });
        expect(tagRepository.manager.createQueryBuilder).toHaveBeenCalledWith(Ticket, 'ticket');
        expect(query.innerJoin).toHaveBeenCalledWith('ticket.tagList', 'tag');
        expect(query.where).not.toHaveBeenCalled();
    });

    it.each([
        [[{ tagID: 'tag-1', ticketCount: '2' }], 2],
        [[], 0]
    ])('reads one tag, counting only its tickets', async (rowList, ticketCount) => {
        query.getRawMany.mockResolvedValue(rowList);

        await expect(service.readOne('tag-1')).resolves.toEqual({ ...tag, ticketCount });

        expect(query.where).toHaveBeenCalledWith('tag.id = :tagID', { tagID: 'tag-1' });
    });

    it('returns 404 when reading a missing tag', async () => {
        tagRepository.findOne.mockResolvedValue(null);

        await expect(service.readOne('tag-9')).rejects.toThrow(new NotFoundException('Tag not found.'));
    });

    it('updates a tag, never letting the body change which tag', async () => {
        await service.update('tag-1', { label: 'Parts needed' });

        expect(tagRepository.preload).toHaveBeenCalledWith({ id: 'tag-1', label: 'Parts needed' });
    });

    it('returns 404 when updating a missing tag', async () => {
        tagRepository.preload.mockResolvedValue(undefined);

        await expect(service.update('tag-9', { label: 'X' })).rejects.toThrow(NotFoundException);
    });
});
