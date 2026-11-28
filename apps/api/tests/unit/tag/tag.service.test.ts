// NPM Modules
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';

// Custom Modules
import Tag from 'src/database/tag.entity';
import LoggerService from 'src/logger/logger.service';
import TagService from 'src/tag/tag.service';

describe('TagService', () => {
    let service: TagService;
    let tagRepository: {
        create: jest.Mock;
        delete: jest.Mock;
        find: jest.Mock;
        findOne: jest.Mock;
        preload: jest.Mock;
        save: jest.Mock;
    };

    const tag = Object.assign(new Tag(), { id: 'tag-1', label: 'Needs parts', slug: 'needs-parts' });

    beforeEach(async () => {
        tagRepository = {
            create: jest.fn((data: Partial<Tag>) => data),
            delete: jest.fn(),
            find: jest.fn().mockResolvedValue([tag]),
            findOne: jest.fn().mockResolvedValue(tag),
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

    it('lists every tag by label', async () => {
        await expect(service.readAll()).resolves.toEqual([tag]);

        expect(tagRepository.find).toHaveBeenCalledWith({ order: { label: 'ASC' } });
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
