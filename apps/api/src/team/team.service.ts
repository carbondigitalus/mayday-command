// NPM Modules
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Not, Repository } from 'typeorm';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';

// Custom Modules
import TeamCreateDTO from './dto/create.dto';
import TeamUpdateDTO from './dto/update.dto';
import Account from 'src/database/account.entity';
import Team from 'src/database/team.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';
import finishedTicketStatuses from 'src/utils/constants/ticket-status';

/** Teams: the help desk's staff teams that tickets are assigned to, and which platform staff belong to each. */
@Injectable()
export default class TeamService {
    /** The account and team repositories, plus the logger. */
    constructor(
        @InjectRepository(Account)
        private accountRepository: Repository<Account>,
        @InjectRepository(Team)
        private teamRepository: Repository<Team>,
        private logger: LoggerService
    ) {}

    /** Adds the account with `accountID` to the team. Only platform admins and agents can belong to one.
     * @throws NotFoundException when the team or the account doesn't exist.
     * @throws BadRequestException when the account doesn't have a platform role.
     * @throws ConflictException when the account is already in the team. */
    async addMember(teamID: string, accountID: string) {
        const logContext = 'TeamService-addMember';

        await this.findOrFail(teamID, logContext);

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
            throw new BadRequestException('Only platform admins and agents can belong to a team.');
        }

        const isMember = await this.teamRepository.exists({
            where: { id: teamID, accountList: { id: accountID } }
        });

        if (isMember) {
            this.logger.warn(`Member add refused: ${accountID} is already in ${teamID}`, logContext);
            throw new ConflictException('That account is already in this team.');
        }

        await this.teamRepository.createQueryBuilder().relation(Team, 'accountList').of(teamID).add(accountID);

        this.logger.debug(`Account ${accountID} added to team ${teamID}`, logContext);

        return { status: 'success' };
    }

    /** Creates an active team with no members. A `code` already in use is refused by the database's unique
     * constraint, which the global TypeORM filter answers with a 409. */
    async create(data: TeamCreateDTO) {
        const logContext = 'TeamService-create';

        const team = await this.teamRepository.save(this.teamRepository.create({ code: data.code, name: data.name }));

        this.logger.debug(`Team created successfully: ${team.code} (ID: ${team.id})`, logContext);

        return team;
    }

    /** The teams `account` may pick from, ordered by name. Platform admins and agents see every team,
     * inactive ones included, so they can manage them, each with its `memberCount`. Anyone else sees only the active
     * ones, without a count. Members themselves aren't included; {@link TeamService.readOne} has them. */
    async readAll(account: Account) {
        const logContext = 'TeamService-readAll';

        const isPlatformRole = !!account.role && platformRoles.includes(account.role);

        const teamList = isPlatformRole
            ? await this.findAllWithMemberCount()
            : await this.teamRepository.find({ order: { name: 'ASC' }, where: { isActive: true } });

        this.logger.debug(`Retrieved ${teamList.length} team(s) for account ${account.id}`, logContext);

        return teamList;
    }

    /** The active teams `account` belongs to, ordered by name, with only the fields a filter needs. */
    async readMine(account: Account) {
        const logContext = 'TeamService-readMine';

        const teamList = await this.teamRepository.find({
            order: { name: 'ASC' },
            select: { code: true, id: true, name: true },
            where: { accountList: { id: account.id }, isActive: true }
        });

        this.logger.debug(`Retrieved ${teamList.length} team(s) of account ${account.id}`, logContext);

        return teamList;
    }

    /** One team with its members. Only the member fields a staff list needs are returned.
     * @throws NotFoundException when the team doesn't exist. */
    async readOne(id: string) {
        const logContext = 'TeamService-readOne';

        const team = await this.teamRepository.findOne({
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

        if (!team) {
            this.logger.warn(`Team not found with ID: ${id}`, logContext);
            throw new NotFoundException('Team not found.');
        }

        this.logger.debug(`Team retrieved successfully: ${team.code} (ID: ${id})`, logContext);

        return team;
    }

    /** Removes the account with `accountID` from the team, by `actor`. An assignee must belong to their ticket's
     * team, so the account is unassigned from every active ticket it holds in this team, each with an
     * "account changed" event by `actor`. All of it happens in one transaction.
     * @throws NotFoundException when the team doesn't exist or the account isn't in it. */
    async removeMember(teamID: string, accountID: string, actor: Account) {
        const logContext = 'TeamService-removeMember';

        await this.findOrFail(teamID, logContext);

        const isMember = await this.teamRepository.exists({
            where: { id: teamID, accountList: { id: accountID } }
        });

        if (!isMember) {
            this.logger.warn(`Member removal failed: ${accountID} isn't in ${teamID}`, logContext);
            throw new NotFoundException('That account is not in this team.');
        }

        const unassignedCount = await this.teamRepository.manager.transaction(async (manager) => {
            const ticketList = await manager.find(Ticket, {
                select: { id: true },
                where: {
                    assignedAccount: { id: accountID },
                    assignedTeam: { id: teamID },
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

            await manager.createQueryBuilder().relation(Team, 'accountList').of(teamID).remove(accountID);

            return ticketList.length;
        });

        this.logger.debug(
            `Account ${accountID} removed from team ${teamID}, unassigned from ${unassignedCount} ticket(s)`,
            logContext
        );

        return { status: 'success' };
    }

    /** Updates the team's name, code or active state, by `actor`. Setting `isActive` to false retires it;
     * teams are never deleted. Retiring an active team also releases its active tickets (see
     * {@link TeamService.releaseActiveTickets}) in the same transaction, so none is left with a retired
     * team. Finished tickets keep it.
     * @throws NotFoundException when the team doesn't exist. */
    async update(id: string, data: TeamUpdateDTO, actor: Account) {
        const logContext = 'TeamService-update';

        const team = await this.findOrFail(id, logContext);
        const isRetiring = team.isActive && data.isActive === false;

        const result = await this.teamRepository.manager.transaction(async (manager) => {
            const updatedTeam = await manager.save(this.teamRepository.merge(team, data));

            if (isRetiring) {
                const releasedCount = await this.releaseActiveTickets(manager, id, actor);

                this.logger.debug(`Team ${id} retired, ${releasedCount} active ticket(s) released`, logContext);
            }

            return updatedTeam;
        });

        this.logger.debug(`Team updated successfully: ${id}`, logContext);

        return result;
    }

    /** Every team, ordered by name, with how many accounts are in each in place of the accounts. */
    private async findAllWithMemberCount() {
        const teamList = await this.teamRepository.find({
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

        return teamList.map(({ accountList, ...team }) => ({
            ...team,
            memberCount: accountList?.length ?? 0
        }));
    }

    /** The team with `id`, without its members.
     * @throws NotFoundException when it doesn't exist. */
    private async findOrFail(id: string, logContext: string) {
        const team = await this.teamRepository.findOne({ where: { id } });

        if (!team) {
            this.logger.warn(`Team not found with ID: ${id}`, logContext);
            throw new NotFoundException('Team not found.');
        }

        return team;
    }

    /** Clears the retired team with `teamID`, and any assignee, from every active ticket it holds, so the
     * tickets go back to the unassigned queue instead of getting lost. Each ticket gets a "team archived" event
     * and, when it had an assignee, an "account changed" event, both by `actor`. Returns how many tickets were
     * released. */
    private async releaseActiveTickets(manager: EntityManager, teamID: string, actor: Account) {
        const ticketList = await manager.find(Ticket, {
            relations: { assignedAccount: true },
            select: { assignedAccount: { id: true }, id: true },
            where: { assignedTeam: { id: teamID }, status: Not(In(finishedTicketStatuses)) }
        });

        if (!ticketList.length) {
            return 0;
        }

        await manager.update(
            Ticket,
            { id: In(ticketList.map((ticket) => ticket.id)) },
            { assignedAccount: null, assignedTeam: null }
        );

        await manager.insert(
            TicketEvent,
            ticketList.flatMap((ticket) => [
                { actor, fromValue: teamID, ticket, toValue: null, type: TicketEventType.TeamArchived },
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
