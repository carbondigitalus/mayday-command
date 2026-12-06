// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import DepartmentController from 'src/department/department.controller';
import DepartmentService from 'src/department/department.service';
import requiresRoleKey from 'src/utils/constants/role';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

describe('DepartmentController', () => {
    let controller: DepartmentController;
    let departmentService: {
        addMember: jest.Mock;
        create: jest.Mock;
        readAll: jest.Mock;
        readMine: jest.Mock;
        readOne: jest.Mock;
        removeMember: jest.Mock;
        update: jest.Mock;
    };

    const admin = Object.assign(new Account(), { id: 'admin-1', role: AccountRole.PlatformAdmin });

    beforeEach(async () => {
        departmentService = {
            addMember: jest.fn(),
            create: jest.fn(),
            readAll: jest.fn(),
            readMine: jest.fn(),
            readOne: jest.fn(),
            removeMember: jest.fn(),
            update: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [DepartmentController],
            providers: [{ provide: DepartmentService, useValue: departmentService }]
        })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get(DepartmentController);
    });

    it.each([
        ['departmentAddMember', DepartmentController.prototype.departmentAddMember],
        ['departmentCreateOne', DepartmentController.prototype.departmentCreateOne],
        ['departmentRemoveMember', DepartmentController.prototype.departmentRemoveMember],
        ['departmentUpdateOne', DepartmentController.prototype.departmentUpdateOne]
    ])('%s is for platform admins only', (_name, handler) => {
        expect(Reflect.getMetadata(requiresRoleKey, handler)).toEqual({
            resourceParam: undefined,
            role: AccountRole.PlatformAdmin
        });
    });

    it.each([
        ['departmentReadMine', DepartmentController.prototype.departmentReadMine],
        ['departmentReadOne', DepartmentController.prototype.departmentReadOne]
    ])('%s is for platform admins and agents', (_name, handler) => {
        expect(Reflect.getMetadata(requiresRoleKey, handler)).toEqual({
            resourceParam: undefined,
            role: [AccountRole.PlatformAdmin, AccountRole.PlatformAgent]
        });
    });

    it('departmentReadAll is open to every role', () => {
        expect(Reflect.getMetadata(requiresRoleKey, DepartmentController.prototype.departmentReadAll)).toEqual({
            resourceParam: undefined,
            role: Object.values(AccountRole)
        });
    });

    it('passes the body to create and the ID to read one', () => {
        controller.departmentCreateOne({ code: 'SUP', name: 'Support' });
        controller.departmentReadOne('dept-1');

        expect(departmentService.create).toHaveBeenCalledWith({ code: 'SUP', name: 'Support' });
        expect(departmentService.readOne).toHaveBeenCalledWith('dept-1');
    });

    it('passes the member from the body, and the signed-in admin for removal', () => {
        controller.departmentAddMember('dept-1', { accountID: 'acc-1' });
        controller.departmentRemoveMember('dept-1', { accountID: 'acc-1' }, admin);

        expect(departmentService.addMember).toHaveBeenCalledWith('dept-1', 'acc-1');
        expect(departmentService.removeMember).toHaveBeenCalledWith('dept-1', 'acc-1', admin);
    });

    it('passes the signed-in admin through an update, for any tickets a retirement releases', () => {
        controller.departmentUpdateOne('dept-1', { isActive: false }, admin);

        expect(departmentService.update).toHaveBeenCalledWith('dept-1', { isActive: false }, admin);
    });

    it('passes the signed-in account to the list, which decides whether inactive ones show', () => {
        controller.departmentReadAll(admin);

        expect(departmentService.readAll).toHaveBeenCalledWith(admin);
    });

    it('passes the signed-in account to the list of its own departments', () => {
        controller.departmentReadMine(admin);

        expect(departmentService.readMine).toHaveBeenCalledWith(admin);
    });
});
