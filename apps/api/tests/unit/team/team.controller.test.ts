// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import TeamController from 'src/team/team.controller';
import TeamService from 'src/team/team.service';
import requiresRoleKey from 'src/utils/constants/role';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

describe('TeamController', () => {
    let controller: TeamController;
    let teamService: {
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
        teamService = {
            addMember: jest.fn(),
            create: jest.fn(),
            readAll: jest.fn(),
            readMine: jest.fn(),
            readOne: jest.fn(),
            removeMember: jest.fn(),
            update: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [TeamController],
            providers: [{ provide: TeamService, useValue: teamService }]
        })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get(TeamController);
    });

    it.each([
        ['teamAddMember', TeamController.prototype.teamAddMember],
        ['teamCreateOne', TeamController.prototype.teamCreateOne],
        ['teamRemoveMember', TeamController.prototype.teamRemoveMember],
        ['teamUpdateOne', TeamController.prototype.teamUpdateOne]
    ])('%s is for platform admins only', (_name, handler) => {
        expect(Reflect.getMetadata(requiresRoleKey, handler)).toEqual({
            resourceParam: undefined,
            role: AccountRole.PlatformAdmin
        });
    });

    it.each([
        ['teamReadMine', TeamController.prototype.teamReadMine],
        ['teamReadOne', TeamController.prototype.teamReadOne]
    ])('%s is for platform admins and agents', (_name, handler) => {
        expect(Reflect.getMetadata(requiresRoleKey, handler)).toEqual({
            resourceParam: undefined,
            role: [AccountRole.PlatformAdmin, AccountRole.PlatformAgent]
        });
    });

    it('teamReadAll is open to every role', () => {
        expect(Reflect.getMetadata(requiresRoleKey, TeamController.prototype.teamReadAll)).toEqual({
            resourceParam: undefined,
            role: Object.values(AccountRole)
        });
    });

    it('passes the body to create and the ID to read one', () => {
        controller.teamCreateOne({ code: 'SUP', name: 'Support' });
        controller.teamReadOne('team-1');

        expect(teamService.create).toHaveBeenCalledWith({ code: 'SUP', name: 'Support' });
        expect(teamService.readOne).toHaveBeenCalledWith('team-1');
    });

    it('passes the member from the body, and the signed-in admin for removal', () => {
        controller.teamAddMember('team-1', { accountID: 'acc-1' });
        controller.teamRemoveMember('team-1', { accountID: 'acc-1' }, admin);

        expect(teamService.addMember).toHaveBeenCalledWith('team-1', 'acc-1');
        expect(teamService.removeMember).toHaveBeenCalledWith('team-1', 'acc-1', admin);
    });

    it('passes the signed-in admin through an update, for any tickets a retirement releases', () => {
        controller.teamUpdateOne('team-1', { isActive: false }, admin);

        expect(teamService.update).toHaveBeenCalledWith('team-1', { isActive: false }, admin);
    });

    it('passes the signed-in account to the list, which decides whether inactive ones show', () => {
        controller.teamReadAll(admin);

        expect(teamService.readAll).toHaveBeenCalledWith(admin);
    });

    it('passes the signed-in account to the list of its own teams', () => {
        controller.teamReadMine(admin);

        expect(teamService.readMine).toHaveBeenCalledWith(admin);
    });
});
