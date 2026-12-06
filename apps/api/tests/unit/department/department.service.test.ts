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
import Department from 'src/database/department.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import Ticket from 'src/database/ticket.entity';
import DepartmentService from 'src/department/department.service';
import LoggerService from 'src/logger/logger.service';

describe('DepartmentService', () => {
    let service: DepartmentService;
    let accountRepository: { findOne: jest.Mock };
    let departmentRepository: {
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
    const department = Object.assign(new Department(), { code: 'buildings', id: 'dept-1', isActive: true });

    /** Where clause for the department's active tickets, as both release paths query them. */
    const activeStatus = Not(In([TicketStatus.Closed, TicketStatus.Locked]));

    beforeEach(async () => {
        relation = { add: jest.fn(), of: jest.fn(), remove: jest.fn() };
        relation.of.mockReturnValue(relation);
        const queryBuilder = { relation: jest.fn().mockReturnValue(relation) };

        manager = {
            createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
            find: jest.fn().mockResolvedValue([]),
            insert: jest.fn(),
            save: jest.fn((entity: Department) => Promise.resolve(entity)),
            update: jest.fn()
        };
        accountRepository = { findOne: jest.fn() };
        departmentRepository = {
            create: jest.fn((data: Partial<Department>) => data),
            createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
            exists: jest.fn().mockResolvedValue(false),
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(department),
            manager: { transaction: jest.fn((work: (transactionManager: typeof manager) => unknown) => work(manager)) },
            merge: jest.fn((target: Department, data: Partial<Department>) => ({ ...target, ...data })),
            save: jest.fn((data: Partial<Department>) => Promise.resolve({ id: 'dept-9', ...data }))
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DepartmentService,
                { provide: getRepositoryToken(Account), useValue: accountRepository },
                { provide: getRepositoryToken(Department), useValue: departmentRepository },
                { provide: LoggerService, useValue: { debug: jest.fn(), warn: jest.fn() } }
            ]
        }).compile();

        service = module.get(DepartmentService);
    });

    describe('addMember', () => {
        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])('adds a %s to the department', async (role) => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role });

            await expect(service.addMember('dept-1', 'acc-1')).resolves.toEqual({ status: 'success' });

            expect(relation.of).toHaveBeenCalledWith('dept-1');
            expect(relation.add).toHaveBeenCalledWith('acc-1');
        });

        it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember, null])(
            'refuses an account whose role is %s (400)',
            async (role) => {
                accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role });

                await expect(service.addMember('dept-1', 'acc-1')).rejects.toThrow(BadRequestException);
                expect(relation.add).not.toHaveBeenCalled();
            }
        );

        it('refuses an account already in the department (409)', async () => {
            accountRepository.findOne.mockResolvedValue({ id: 'acc-1', role: AccountRole.PlatformAgent });
            departmentRepository.exists.mockResolvedValue(true);

            await expect(service.addMember('dept-1', 'acc-1')).rejects.toThrow(ConflictException);
        });

        it('returns 404 for a missing department or account', async () => {
            await expect(service.addMember('dept-1', 'acc-9')).rejects.toThrow(
                new NotFoundException('Account not found.')
            );

            departmentRepository.findOne.mockResolvedValue(null);

            await expect(service.addMember('dept-9', 'acc-1')).rejects.toThrow(
                new NotFoundException('Department not found.')
            );
        });
    });

    describe('create', () => {
        it('saves only the code and name', async () => {
            await service.create({ code: 'buildings', name: 'Buildings' });

            expect(departmentRepository.create).toHaveBeenCalledWith({ code: 'buildings', name: 'Buildings' });
            expect(departmentRepository.save).toHaveBeenCalled();
        });
    });

    describe('readAll', () => {
        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
            'lists every department, inactive included, with member counts for a %s',
            async (role) => {
                departmentRepository.find.mockResolvedValue([
                    { accountList: [{ id: 'agent-1' }, { id: 'agent-2' }], id: 'dept-1', isActive: true },
                    { accountList: [], id: 'dept-2', isActive: false },
                    { id: 'dept-3', isActive: true }
                ]);

                await expect(service.readAll(Object.assign(new Account(), { id: 'staff-1', role }))).resolves.toEqual([
                    { id: 'dept-1', isActive: true, memberCount: 2 },
                    { id: 'dept-2', isActive: false, memberCount: 0 },
                    { id: 'dept-3', isActive: true, memberCount: 0 }
                ]);

                expect(departmentRepository.find).toHaveBeenCalledWith(
                    expect.objectContaining({
                        order: { name: 'ASC' },
                        relations: { accountList: true },
                        select: expect.objectContaining({ accountList: { id: true } })
                    })
                );
            }
        );

        it.each([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember])(
            'lists only active departments for a %s',
            async (role) => {
                await service.readAll(Object.assign(new Account(), { id: 'acc-1', role }));

                expect(departmentRepository.find).toHaveBeenCalledWith({
                    order: { name: 'ASC' },
                    where: { isActive: true }
                });
            }
        );
    });

    describe('readMine', () => {
        it('lists the active departments the account belongs to, by name', async () => {
            const mine = [{ code: 'billing', id: 'dept-2', name: 'Billing' }];
            departmentRepository.find.mockResolvedValue(mine);

            await expect(service.readMine(admin)).resolves.toEqual(mine);

            expect(departmentRepository.find).toHaveBeenCalledWith({
                order: { name: 'ASC' },
                select: { code: true, id: true, name: true },
                where: { accountList: { id: 'admin-1' }, isActive: true }
            });
        });

        it('returns an empty list when the account is in no department', async () => {
            await expect(service.readMine(admin)).resolves.toEqual([]);
        });
    });

    describe('readOne', () => {
        it('loads the department with only the member fields a staff list needs', async () => {
            await service.readOne('dept-1');

            expect(departmentRepository.findOne).toHaveBeenCalledWith(
                expect.objectContaining({
                    relations: { accountList: true },
                    select: expect.objectContaining({
                        accountList: { email: true, firstName: true, id: true, lastName: true, role: true }
                    }),
                    where: { id: 'dept-1' }
                })
            );
        });

        it('returns 404 for a missing department', async () => {
            departmentRepository.findOne.mockResolvedValue(null);

            await expect(service.readOne('dept-9')).rejects.toThrow(NotFoundException);
        });
    });

    describe('removeMember', () => {
        beforeEach(() => {
            departmentRepository.exists.mockResolvedValue(true);
        });

        it("unassigns the agent from the department's active tickets, with an event by the admin", async () => {
            manager.find.mockResolvedValue([{ id: 'ticket-1' }, { id: 'ticket-2' }]);

            await service.removeMember('dept-1', 'agent-1', admin);

            expect(manager.find).toHaveBeenCalledWith(Ticket, {
                select: { id: true },
                where: {
                    assignedAccount: { id: 'agent-1' },
                    assignedDepartment: { id: 'dept-1' },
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
            await service.removeMember('dept-1', 'agent-1', admin);

            expect(manager.update).not.toHaveBeenCalled();
            expect(manager.insert).not.toHaveBeenCalled();
            expect(relation.remove).toHaveBeenCalledWith('agent-1');
        });

        it('returns 404 when the account is not in the department', async () => {
            departmentRepository.exists.mockResolvedValue(false);

            await expect(service.removeMember('dept-1', 'agent-1', admin)).rejects.toThrow(NotFoundException);
            expect(departmentRepository.manager.transaction).not.toHaveBeenCalled();
        });
    });

    describe('update', () => {
        it('saves the change without touching tickets when the department stays active', async () => {
            await service.update('dept-1', { name: 'Facilities' }, admin);

            expect(manager.save).toHaveBeenCalledWith(expect.objectContaining({ id: 'dept-1', name: 'Facilities' }));
            expect(manager.find).not.toHaveBeenCalled();
        });

        it('releases its active tickets when it is retired, logging the archive and any unassignment', async () => {
            manager.find.mockResolvedValue([
                { assignedAccount: { id: 'agent-1' }, id: 'ticket-1' },
                { assignedAccount: null, id: 'ticket-2' }
            ]);

            await service.update('dept-1', { isActive: false }, admin);

            expect(manager.find).toHaveBeenCalledWith(Ticket, {
                relations: { assignedAccount: true },
                select: { assignedAccount: { id: true }, id: true },
                where: { assignedDepartment: { id: 'dept-1' }, status: activeStatus }
            });
            expect(manager.update).toHaveBeenCalledWith(
                Ticket,
                { id: In(['ticket-1', 'ticket-2']) },
                { assignedAccount: null, assignedDepartment: null }
            );
            expect(manager.insert).toHaveBeenCalledWith(TicketEvent, [
                expect.objectContaining({
                    actor: admin,
                    fromValue: 'dept-1',
                    type: TicketEventType.DepartmentArchived
                }),
                expect.objectContaining({ actor: admin, fromValue: 'agent-1', type: TicketEventType.AccountChanged }),
                expect.objectContaining({ actor: admin, fromValue: 'dept-1', type: TicketEventType.DepartmentArchived })
            ]);
        });

        it('does not release tickets again for a department that was already retired', async () => {
            departmentRepository.findOne.mockResolvedValue({ ...department, isActive: false });

            await service.update('dept-1', { isActive: false }, admin);

            expect(manager.find).not.toHaveBeenCalled();
        });

        it('returns 404 for a missing department', async () => {
            departmentRepository.findOne.mockResolvedValue(null);

            await expect(service.update('dept-9', { name: 'X' }, admin)).rejects.toThrow(NotFoundException);
        });
    });
});
