// NPM Modules
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Not, Repository } from 'typeorm';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';

// Custom Modules
import DepartmentCreateDTO from './dto/create.dto';
import DepartmentUpdateDTO from './dto/update.dto';
import Account from 'src/database/account.entity';
import Department from 'src/database/department.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';
import finishedTicketStatuses from 'src/utils/constants/ticket-status';

/** Departments: the help desk's staff teams that tickets are assigned to, and which platform staff belong to each. */
@Injectable()
export default class DepartmentService {
    /** The account and department repositories, plus the logger. */
    constructor(
        @InjectRepository(Account)
        private accountRepository: Repository<Account>,
        @InjectRepository(Department)
        private departmentRepository: Repository<Department>,
        private logger: LoggerService
    ) {}

    /** Adds the account with `accountID` to the department. Only platform admins and agents can belong to one.
     * @throws NotFoundException when the department or the account doesn't exist.
     * @throws BadRequestException when the account doesn't have a platform role.
     * @throws ConflictException when the account is already in the department. */
    async addMember(departmentID: string, accountID: string) {
        const logContext = 'DepartmentService-addMember';

        await this.findOrFail(departmentID, logContext);

        const account = await this.accountRepository.findOne({
            select: { id: true, role: true },
            where: { id: accountID }
        });

        if (!account) {
            this.logger.warn(`Member add failed: Account not found for ID: ${accountID}`, logContext);
            throw new NotFoundException('Account not found.');
        }

        if (!account.role || !platformRoles.includes(account.role)) {
            this.logger.warn(`Member add refused: ${accountID} doesn't have a platform role`, logContext);
            throw new BadRequestException('Only platform admins and agents can belong to a department.');
        }

        const isMember = await this.departmentRepository.exists({
            where: { id: departmentID, accountList: { id: accountID } }
        });

        if (isMember) {
            this.logger.warn(`Member add refused: ${accountID} is already in ${departmentID}`, logContext);
            throw new ConflictException('That account is already in this department.');
        }

        await this.departmentRepository
            .createQueryBuilder()
            .relation(Department, 'accountList')
            .of(departmentID)
            .add(accountID);

        this.logger.debug(`Account ${accountID} added to department ${departmentID}`, logContext);

        return { status: 'success' };
    }

    /** Creates an active department with no members. A `code` already in use is refused by the database's unique
     * constraint, which the global TypeORM filter answers with a 409. */
    async create(data: DepartmentCreateDTO) {
        const logContext = 'DepartmentService-create';

        const department = await this.departmentRepository.save(
            this.departmentRepository.create({ code: data.code, name: data.name })
        );

        this.logger.debug(`Department created successfully: ${department.code} (ID: ${department.id})`, logContext);

        return department;
    }

    /** The departments `account` may pick from, ordered by name. Platform admins and agents see every department,
     * inactive ones included, so they can manage them, each with its `memberCount`. Anyone else sees only the active
     * ones, without a count. Members themselves aren't included; {@link DepartmentService.readOne} has them. */
    async readAll(account: Account) {
        const logContext = 'DepartmentService-readAll';

        const isPlatformRole = !!account.role && platformRoles.includes(account.role);

        const departmentList = isPlatformRole
            ? await this.findAllWithMemberCount()
            : await this.departmentRepository.find({ order: { name: 'ASC' }, where: { isActive: true } });

        this.logger.debug(`Retrieved ${departmentList.length} department(s) for account ${account.id}`, logContext);

        return departmentList;
    }

    /** The active departments `account` belongs to, ordered by name, with only the fields a filter needs. */
    async readMine(account: Account) {
        const logContext = 'DepartmentService-readMine';

        const departmentList = await this.departmentRepository.find({
            order: { name: 'ASC' },
            select: { code: true, id: true, name: true },
            where: { accountList: { id: account.id }, isActive: true }
        });

        this.logger.debug(`Retrieved ${departmentList.length} department(s) of account ${account.id}`, logContext);

        return departmentList;
    }

    /** One department with its members. Only the member fields a staff list needs are returned.
     * @throws NotFoundException when the department doesn't exist. */
    async readOne(id: string) {
        const logContext = 'DepartmentService-readOne';

        const department = await this.departmentRepository.findOne({
            relations: { accountList: true },
            select: {
                accountList: { email: true, firstName: true, id: true, lastName: true, role: true },
                code: true,
                createdOn: true,
                id: true,
                isActive: true,
                name: true,
                updatedOn: true
            },
            where: { id }
        });

        if (!department) {
            this.logger.warn(`Department not found with ID: ${id}`, logContext);
            throw new NotFoundException('Department not found.');
        }

        this.logger.debug(`Department retrieved successfully: ${department.code} (ID: ${id})`, logContext);

        return department;
    }

    /** Removes the account with `accountID` from the department, by `actor`. An assignee must belong to their ticket's
     * department, so the account is unassigned from every active ticket it holds in this department, each with an
     * "account changed" event by `actor`. All of it happens in one transaction.
     * @throws NotFoundException when the department doesn't exist or the account isn't in it. */
    async removeMember(departmentID: string, accountID: string, actor: Account) {
        const logContext = 'DepartmentService-removeMember';

        await this.findOrFail(departmentID, logContext);

        const isMember = await this.departmentRepository.exists({
            where: { id: departmentID, accountList: { id: accountID } }
        });

        if (!isMember) {
            this.logger.warn(`Member removal failed: ${accountID} isn't in ${departmentID}`, logContext);
            throw new NotFoundException('That account is not in this department.');
        }

        const unassignedCount = await this.departmentRepository.manager.transaction(async (manager) => {
            const ticketList = await manager.find(Ticket, {
                select: { id: true },
                where: {
                    assignedAccount: { id: accountID },
                    assignedDepartment: { id: departmentID },
                    status: Not(In(finishedTicketStatuses))
                }
            });

            if (ticketList.length) {
                await manager.update(
                    Ticket,
                    { id: In(ticketList.map((ticket) => ticket.id)) },
                    { assignedAccount: null }
                );
                await manager.insert(
                    TicketEvent,
                    ticketList.map((ticket) => ({
                        actor,
                        fromValue: accountID,
                        ticket,
                        toValue: null,
                        type: TicketEventType.AccountChanged
                    }))
                );
            }

            await manager.createQueryBuilder().relation(Department, 'accountList').of(departmentID).remove(accountID);

            return ticketList.length;
        });

        this.logger.debug(
            `Account ${accountID} removed from department ${departmentID}, unassigned from ${unassignedCount} ticket(s)`,
            logContext
        );

        return { status: 'success' };
    }

    /** Updates the department's name, code or active state, by `actor`. Setting `isActive` to false retires it;
     * departments are never deleted. Retiring an active department also releases its active tickets (see
     * {@link DepartmentService.releaseActiveTickets}) in the same transaction, so none is left with a retired
     * department. Finished tickets keep it.
     * @throws NotFoundException when the department doesn't exist. */
    async update(id: string, data: DepartmentUpdateDTO, actor: Account) {
        const logContext = 'DepartmentService-update';

        const department = await this.findOrFail(id, logContext);
        const isRetiring = department.isActive && data.isActive === false;

        const result = await this.departmentRepository.manager.transaction(async (manager) => {
            const updatedDepartment = await manager.save(this.departmentRepository.merge(department, data));

            if (isRetiring) {
                const releasedCount = await this.releaseActiveTickets(manager, id, actor);

                this.logger.debug(`Department ${id} retired, ${releasedCount} active ticket(s) released`, logContext);
            }

            return updatedDepartment;
        });

        this.logger.debug(`Department updated successfully: ${id}`, logContext);

        return result;
    }

    /** Every department, ordered by name, with how many accounts are in each in place of the accounts. */
    private async findAllWithMemberCount() {
        const departmentList = await this.departmentRepository.find({
            order: { name: 'ASC' },
            relations: { accountList: true },
            select: {
                accountList: { id: true },
                code: true,
                createdOn: true,
                id: true,
                isActive: true,
                name: true,
                updatedOn: true
            }
        });

        return departmentList.map(({ accountList, ...department }) => ({
            ...department,
            memberCount: accountList?.length ?? 0
        }));
    }

    /** The department with `id`, without its members.
     * @throws NotFoundException when it doesn't exist. */
    private async findOrFail(id: string, logContext: string) {
        const department = await this.departmentRepository.findOne({ where: { id } });

        if (!department) {
            this.logger.warn(`Department not found with ID: ${id}`, logContext);
            throw new NotFoundException('Department not found.');
        }

        return department;
    }

    /** Clears the retired department with `departmentID`, and any assignee, from every active ticket it holds, so the
     * tickets go back to the unassigned queue instead of getting lost. Each ticket gets a "department archived" event
     * and, when it had an assignee, an "account changed" event, both by `actor`. Returns how many tickets were
     * released. */
    private async releaseActiveTickets(manager: EntityManager, departmentID: string, actor: Account) {
        const ticketList = await manager.find(Ticket, {
            relations: { assignedAccount: true },
            select: { assignedAccount: { id: true }, id: true },
            where: { assignedDepartment: { id: departmentID }, status: Not(In(finishedTicketStatuses)) }
        });

        if (!ticketList.length) {
            return 0;
        }

        await manager.update(
            Ticket,
            { id: In(ticketList.map((ticket) => ticket.id)) },
            { assignedAccount: null, assignedDepartment: null }
        );

        await manager.insert(
            TicketEvent,
            ticketList.flatMap((ticket) => [
                { actor, fromValue: departmentID, ticket, toValue: null, type: TicketEventType.DepartmentArchived },
                ...(ticket.assignedAccount
                    ? [
                          {
                              actor,
                              fromValue: ticket.assignedAccount.id,
                              ticket,
                              toValue: null,
                              type: TicketEventType.AccountChanged
                          }
                      ]
                    : [])
            ])
        );

        return ticketList.length;
    }
}
