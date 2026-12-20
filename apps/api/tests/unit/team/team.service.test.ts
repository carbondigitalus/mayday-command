// NPM Modules
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { In, Not } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import Team from 'src/database/team.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';
import TeamService from 'src/team/team.service';

describe('TeamService', () => {
    let service: TeamService;
    let accountRepository: { findOne: jest.Mock };
    let teamRepository: {
        create: jest.Mock;
        createQueryBuilder: jest.Mock;
        exists: jest.Mock;
        find: jest.Mock;
        findOne: jest.Mock;
        manager: { transaction: jest.Mock };
        merge: jest.Mock;
        save: jest.Mock;
    };
    /** The transaction's entity manager. */
    let manager: {
        createQueryBuilder: jest.Mock;
        find: jest.Mock;
        insert: jest.Mock;
        save: jest.Mock;
        update: jest.Mock;
    };
    let relation: { add: jest.Mock; of: jest.Mock; remove: jest.Mock };

    const admin = Object.assign(new Account(), { id: 'admin-1', role: AccountRole.PlatformAdmin });
    const team = Object.assign(new Team(), { code: 'buildings', id: 'team-1', isActive: true });

    /** Where clause for the team's active tickets, as both release paths query them. */
    const activeStatus = Not(In([TicketStatus.Closed, TicketStatus.Locked]));

    beforeEach(async () => {
        relation = { add: jest.fn(), of: jest.fn(), remove: jest.fn() };
        relation.of.mockReturnValue(relation);
        const queryBuilder = { relation: jest.fn().mockReturnValue(relation) };

        manager = {
            createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
            find: jest.fn().mockResolvedValue([]),
            insert: jest.fn(),
            save: jest.fn((entity: Team) => Promise.resolve(entity)),
            update: jest.fn()
        };
        accountRepository = { findOne: jest.fn() };
        teamRepository = {
            create: jest.fn((data: Partial<Team>) => data),
            createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
            exists: jest.fn().mockResolvedValue(false),
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(team),
            manager: { transaction: jest.fn((work: (transactionManager: typeof manager) => unknown) => work(manager)) },
            merge: jest.fn((target: Team, data: Partial<Team>) => ({ ...target, ...data })),
            save: jest.fn((data: Partial<Team>) => Promise.resolve({ id: 'team-9', ...data }))
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TeamService,
                { provide: getRepositoryToken(Account), useValue: accountRepository },
                { provide: getRepositoryToken(Team), useValue: teamRepository },
                { provide: LoggerService, useValue: { debug: jest.fn(), warn: jest.fn() } }
            ]
        }).compile();

        service = module.get(TeamService);
    });

    describe('addMember', () => {
        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])('adds a %s to the team', async (role) => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role });

            await expect(service.addMember('team-1', 'acc-1')).resolves.toEqual({ status: 'success' });

            expect(relation.of).toHaveBeenCalledWith('team-1');
            expect(relation.add).toHaveBeenCalledWith('acc-1');
        });

        it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember, null])(
            'refuses an account whose role is %s (400)',
            async (role) => {
                accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role });

                await expect(service.addMember('team-1', 'acc-1')).rejects.toThrow(BadRequestException);
                expect(relation.add).not.toHaveBeenCalled();
            }
        );

        it('refuses an account already in the team (409)', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role: AccountRole.PlatformAgent });
            teamRepository.exists.mockResolvedValue(true);

            await expect(service.addMember('team-1', 'acc-1')).rejects.toThrow(ConflictException);
        });

        it('returns 404 for a missing team or account', async () => {
            await expect(service.addMember('team-1', 'acc-9')).rejects.toThrow(
                new NotFoundException('Account not found.')
            );

            teamRepository.findOne.mockResolvedValue(null);

            await expect(service.addMember('team-9', 'acc-1')).rejects.toThrow(
                new NotFoundException('Team not found.')
            );
        });
    });

    describe('create', () => {
        it('saves only the code and name', async () => {
            await service.create({ code: 'buildings', name: 'Buildings' });

            expect(teamRepository.create).toHaveBeenCalledWith({ code: 'buildings', name: 'Buildings' });
            expect(teamRepository.save).toHaveBeenCalled();
        });
    });

    describe('readAll', () => {
        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
            'lists every team, inactive included, with member counts for a %s',
            async (role) => {
                teamRepository.find.mockResolvedValue([
                    { accountList: [{ id: 'agent-1' }, { id: 'agent-2' }], id: 'team-1', isActive: true },
                    { accountList: [], id: 'team-2', isActive: false },
                    { id: 'team-3', isActive: true }
                ]);

                await expect(service.readAll(Object.assign(new Account(), { id: 'staff-1', role }))).resolves.toEqual([
                    { id: 'team-1', isActive: true, memberCount: 2 },
                    { id: 'team-2', isActive: false, memberCount: 0 },
                    { id: 'team-3', isActive: true, memberCount: 0 }
                ]);

                expect(teamRepository.find).toHaveBeenCalledWith(
                    expect.objectContaining({
                        order: { name: 'ASC' },
                        relations: { accountList: true },
                        select: expect.objectContaining({ accountList: { id: true } })
                    })
                );
            }
        );

        it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember])(
            'lists only active teams for a %s',
            async (role) => {
                await service.readAll(Object.assign(new Account(), { id: 'acc-1', role }));

                expect(teamRepository.find).toHaveBeenCalledWith({
                    order: { name: 'ASC' },
                    where: { isActive: true }
                });
            }
        );
    });

    describe('readMine', () => {
        it('lists the active teams the account belongs to, by name', async () => {
            const mine = [{ code: 'billing', id: 'team-2', name: 'Billing' }];
            teamRepository.find.mockResolvedValue(mine);

            await expect(service.readMine(admin)).resolves.toEqual(mine);

            expect(teamRepository.find).toHaveBeenCalledWith({
                order: { name: 'ASC' },
                select: { code: true, id: true, name: true },
                where: { accountList: { id: 'admin-1' }, isActive: true }
            });
        });

        it('returns an empty list when the account is in no team', async () => {
            await expect(service.readMine(admin)).resolves.toEqual([]);
        });
    });

    describe('readOne', () => {
        it('loads the team with only the member fields a staff list needs', async () => {
            await service.readOne('team-1');

            expect(teamRepository.findOne).toHaveBeenCalledWith(
                expect.objectContaining({
                    relations: { accountList: true },
                    select: expect.objectContaining({
                        accountList: { email: true, firstName: true, id: true, lastName: true, role: true }
                    }),
                    where: { id: 'team-1' }
                })
            );
        });

        it('returns 404 for a missing team', async () => {
            teamRepository.findOne.mockResolvedValue(null);

            await expect(service.readOne('team-9')).rejects.toThrow(NotFoundException);
        });
    });

    describe('removeMember', () => {
        beforeEach(() => {
            teamRepository.exists.mockResolvedValue(true);
        });

        it("unassigns the agent from the team's active tickets, with an event by the admin", async () => {
            manager.find.mockResolvedValue([{ id: 'ticket-1' }, { id: 'ticket-2' }]);

            await service.removeMember('team-1', 'agent-1', admin);

            expect(manager.find).toHaveBeenCalledWith(Ticket, {
                select: { id: true },
                where: {
                    assignedAccount: { id: 'agent-1' },
                    assignedTeam: { id: 'team-1' },
                    status: activeStatus
                }
            });
            expect(manager.update).toHaveBeenCalledWith(
                Ticket,
                { id: In(['ticket-1', 'ticket-2']) },
                { assignedAccount: null }
            );
            expect(manager.insert).toHaveBeenCalledWith(TicketEvent, [
                {
                    actor: admin,
                    fromValue: 'agent-1',
                    ticket: { id: 'ticket-1' },
                    toValue: null,
                    type: TicketEventType.AccountChanged
                },
                {
                    actor: admin,
                    fromValue: 'agent-1',
                    ticket: { id: 'ticket-2' },
                    toValue: null,
                    type: TicketEventType.AccountChanged
                }
            ]);
            expect(relation.remove).toHaveBeenCalledWith('agent-1');
        });

        it('only removes the membership when the agent holds no active tickets there', async () => {
            await service.removeMember('team-1', 'agent-1', admin);

            expect(manager.update).not.toHaveBeenCalled();
            expect(manager.insert).not.toHaveBeenCalled();
            expect(relation.remove).toHaveBeenCalledWith('agent-1');
        });

        it('returns 404 when the account is not in the team', async () => {
            teamRepository.exists.mockResolvedValue(false);

            await expect(service.removeMember('team-1', 'agent-1', admin)).rejects.toThrow(NotFoundException);
            expect(teamRepository.manager.transaction).not.toHaveBeenCalled();
        });
    });

    describe('update', () => {
        it('saves the change without touching tickets when the team stays active', async () => {
            await service.update('team-1', { name: 'Facilities' }, admin);

            expect(manager.save).toHaveBeenCalledWith(expect.objectContaining({ id: 'team-1', name: 'Facilities' }));
            expect(manager.find).not.toHaveBeenCalled();
        });

        it('releases its active tickets when it is retired, logging the archive and any unassignment', async () => {
            manager.find.mockResolvedValue([
                { assignedAccount: { id: 'agent-1' }, id: 'ticket-1' },
                { assignedAccount: null, id: 'ticket-2' }
            ]);

            await service.update('team-1', { isActive: false }, admin);

            expect(manager.find).toHaveBeenCalledWith(Ticket, {
                relations: { assignedAccount: true },
                select: { assignedAccount: { id: true }, id: true },
                where: { assignedTeam: { id: 'team-1' }, status: activeStatus }
            });
            expect(manager.update).toHaveBeenCalledWith(
                Ticket,
                { id: In(['ticket-1', 'ticket-2']) },
                { assignedAccount: null, assignedTeam: null }
            );
            expect(manager.insert).toHaveBeenCalledWith(TicketEvent, [
                expect.objectContaining({
                    actor: admin,
                    fromValue: 'team-1',
                    type: TicketEventType.TeamArchived
                }),
                expect.objectContaining({ actor: admin, fromValue: 'agent-1', type: TicketEventType.AccountChanged }),
                expect.objectContaining({ actor: admin, fromValue: 'team-1', type: TicketEventType.TeamArchived })
            ]);
        });

        it('does not release tickets again for a team that was already retired', async () => {
            teamRepository.findOne.mockResolvedValue({ ...team, isActive: false });

            await service.update('team-1', { isActive: false }, admin);

            expect(manager.find).not.toHaveBeenCalled();
        });

        it('returns 404 for a missing team', async () => {
            teamRepository.findOne.mockResolvedValue(null);

            await expect(service.update('team-9', { name: 'X' }, admin)).rejects.toThrow(NotFoundException);
        });
    });
});
