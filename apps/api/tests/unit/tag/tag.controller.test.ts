// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import TagController from 'src/tag/tag.controller';
import TagService from 'src/tag/tag.service';
import requiresRoleKey from 'src/utils/constants/role';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

describe('TagController', () => {
    let controller: TagController;
    let tagService: {
        create: jest.Mock;
        delete: jest.Mock;
        readAll: jest.Mock;
        readOne: jest.Mock;
        update: jest.Mock;
    };

    beforeEach(async () => {
        tagService = {
            create: jest.fn(),
            delete: jest.fn(),
            readAll: jest.fn(),
            readOne: jest.fn(),
            update: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [TagController],
            providers: [{ provide: TagService, useValue: tagService }]
        })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get(TagController);
    });

    it.each([
        ['tagCreateOne', TagController.prototype.tagCreateOne],
        ['tagDeleteOne', TagController.prototype.tagDeleteOne],
        ['tagReadAll', TagController.prototype.tagReadAll],
        ['tagReadOne', TagController.prototype.tagReadOne],
        ['tagUpdateOne', TagController.prototype.tagUpdateOne]
    ])('%s is for platform admins and agents, on the route itself where RolesGuard reads it', (_name, handler) => {
        expect(Reflect.getMetadata(requiresRoleKey, handler)).toEqual({
            resourceParam: undefined,
            role: [AccountRole.PlatformAdmin, AccountRole.PlatformAgent]
        });
    });

    it('passes each request to the service', () => {
        controller.tagCreateOne({ label: 'Billing', slug: 'billing' });
        controller.tagDeleteOne('tag-1');
        controller.tagReadAll();
        controller.tagReadOne('tag-1');
        controller.tagUpdateOne('tag-1', { label: 'Invoices' });

        expect(tagService.create).toHaveBeenCalledWith({ label: 'Billing', slug: 'billing' });
        expect(tagService.delete).toHaveBeenCalledWith('tag-1');
        expect(tagService.readAll).toHaveBeenCalled();
        expect(tagService.readOne).toHaveBeenCalledWith('tag-1');
        expect(tagService.update).toHaveBeenCalledWith('tag-1', { label: 'Invoices' });
    });
});
