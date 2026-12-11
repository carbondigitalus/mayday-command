// NPM Modules
import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Brackets, FindOptionsSelect, In, LessThan, Not, Repository } from 'typeorm';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import { activeStatusFilter, myDepartmentsFilter } from '@mayday-command/utils/constants/ticket.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import TicketCreateDTO from './dto/create.dto';
import TicketMessageDTO from './dto/message.dto';
import TicketQueryDTO from './dto/query.dto';
import TicketUpdateDTO from './dto/update.dto';
import TicketChanges from './ticket-changes';
import TicketNotificationService from './ticket-notification.service';
import AssetsService from 'src/assets/assets.service';
import Account from 'src/database/account.entity';
import Asset from 'src/database/asset.entity';
import Department from 'src/database/department.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import Tag from 'src/database/tag.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import TicketMessage from 'src/database/ticket-message.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';
import deactivatedOrganizationMessage from 'src/utils/constants/deactivated-organization';
import finishedTicketStatuses from 'src/utils/constants/ticket-status';
import ticketTimers from 'src/utils/constants/ticket-timers';
import canViewTicket from 'src/utils/helpers/canViewTicket';

/** One day, in milliseconds. */
const dayMS = 24 * 60 * 60 * 1000;

/** Postgres advisory lock key the timer sweep holds while it runs, so when several API instances fire the hourly job
 * at once, only one of them does the work. Any fixed number works, as long as no other lock uses it. */
const ticketTimersLockKey = 4_031_999;

/** The account fields shown wherever a ticket names someone. */
const accountSummarySelect: FindOptionsSelect<Account> = { firstName: true, id: true, lastName: true };

/** Everything a ticket's detail view loads, including what access checks and reopen cleanup need. */
const ticketDetailSelect: FindOptionsSelect<Ticket> = {
    assignedAccount: { ...accountSummarySelect, role: true },
    assignedDepartment: { code: true, id: true, isActive: true, name: true },
    channel: true,
    createdBy: accountSummarySelect,
    createdOn: true,
    id: true,
    number: true,
    organization: { id: true, isActive: true, name: true },
    priority: true,
    requester: { ...accountSummarySelect, email: true },
    status: true,
    statusChangedOn: true,
    subject: true,
    type: true,
    updatedOn: true
};

/** Statuses a customer's reply moves back to open: the ticket was waiting on them, or they're answering after it was
 * resolved or closed. */
const reopenOnCustomerReplyStatuses: TicketStatus[] = [
    TicketStatus.Closed,
    TicketStatus.Pending,
    TicketStatus.Resolved
];

/** The statuses the requester is emailed about. */
const announcedTicketStatuses: TicketStatus[] = [TicketStatus.Closed, TicketStatus.Resolved];

/** Events only platform staff see, because tags are staff only. */
const staffOnlyEventTypes: TicketEventType[] = [TicketEventType.TagAdded, TicketEventType.TagRemoved];

/** Events whose values are department IDs. */
const departmentEventTypes: TicketEventType[] = [TicketEventType.DepartmentArchived, TicketEventType.DepartmentChanged];

/** Tickets: creating them, replying, changing them, and reading them within each role's visibility. */
@Injectable()
export default class TicketService {
    /** The account, department, organization, tag, ticket and ticket message repositories, plus the assets service, the
     * logger and the service that emails people about what happens on a ticket. */
    constructor(
        @InjectRepository(Account)
        private accountRepository: Repository<Account>,
        @InjectRepository(Department)
        private departmentRepository: Repository<Department>,
        @InjectRepository(Membership)
        private membershipRepository: Repository<Membership>,
        @InjectRepository(Organization)
        private organizationRepository: Repository<Organization>,
        @InjectRepository(Tag)
        private tagRepository: Repository<Tag>,
        @InjectRepository(Ticket)
        private ticketRepository: Repository<Ticket>,
        @InjectRepository(TicketEvent)
        private ticketEventRepository: Repository<TicketEvent>,
        @InjectRepository(TicketMessage)
        private ticketMessageRepository: Repository<TicketMessage>,
        private assetsService: AssetsService,
        private logger: LoggerService,
        private ticketNotificationService: TicketNotificationService
    ) {}

    /** Adds `author`'s reply to the ticket, with any attachments in `files`. Only staff can write internal notes. A
     * customer's reply moves a pending, resolved or closed ticket back to open, clearing an assignment that's no
     * longer valid if it was closed. A locked ticket refuses every reply: staff set it back to closed first, reply, and
     * lock it again. A staff reply doesn't change the status. Uploaded attachments are deleted again if saving the
     * reply fails. Once it's saved, a staff reply is emailed to the requester and a customer's to the assignee as the
     * reply leaves them (a reopened ticket may have lost its assignee); an internal note emails nobody.
     * @throws ForbiddenException when a customer sends an internal note.
     * @throws ConflictException when the ticket is locked.
     * @throws NotFoundException when the ticket doesn't exist or `author` may not see it. */
    async addMessage(
        ticketID: string,
        data: TicketMessageDTO,
        files: Express.Multer.File[] | undefined,
        author: Account
    ) {
        const logContext = 'TicketService-addMessage';

        const isStaff = this.isPlatformRole(author);
        const isInternal = data.isInternal === 'true';

        if (isInternal && !isStaff) {
            this.logger.warn(`Internal note refused for ${author.id}: not staff`, logContext);
            throw new ForbiddenException('Only staff can add internal notes.');
        }

        const ticket = await this.findVisibleTicket(ticketID, author, logContext);

        if (!isStaff) {
            await this.assertWritable(ticket, author, logContext);
        }

        if (ticket.status === TicketStatus.Locked) {
            this.logger.warn(`Reply refused for ${author.id}: ticket ${ticketID} is locked`, logContext);
            throw new ConflictException(
                isStaff
                    ? 'This ticket is locked. Set it back to closed before replying, then lock it again.'
                    : 'This ticket is locked. Please open a new ticket.'
            );
        }

        const changes = new TicketChanges(ticket, author);

        if (!isStaff && reopenOnCustomerReplyStatuses.includes(ticket.status)) {
            await this.applyStatus(changes, ticket.status, TicketStatus.Open);
        }

        const attachmentList = await this.uploadAttachments(files, author);

        try {
            await this.ticketRepository.manager.transaction(async (manager) => {
                await manager.save(
                    manager.create(TicketMessage, { attachmentList, author, body: data.body, isInternal, ticket })
                );
                await changes.save(manager);
            });
        } catch (error) {
            await this.discardAttachments(attachmentList);

            throw error;
        }

        this.logger.debug(`Message added to ticket ${ticketID} by ${author.id}`, logContext);

        if (!isInternal) {
            const notifiable = await this.findNotifiableTicket(ticket, changes.assignedAccount);

            if (notifiable) {
                await this.ticketNotificationService.replied(notifiable, author, isInternal);
            }
        }

        return this.readOne(ticketID, author);
    }

    /** Runs the ticket timers (see {@link ticketTimers}): resolved and pending tickets close after 7 days, closed tickets
     * lock after 30. Each change restarts the ticket's `statusChangedOn` and gets a "status changed" event with a null
     * actor, meaning the system made it. Everything runs in one transaction holding a Postgres advisory lock; if
     * another API instance already holds it, this run does nothing. Returns one `from → to: count` line per timer,
     * or `null` when another instance was running them. Once they're saved, each requester whose ticket was closed is
     * emailed that it closed on its own. */
    async applyTimers() {
        const logContext = 'TicketService-applyTimers';

        const closedIDList: string[] = [];

        const changedCounts = await this.ticketRepository.manager.transaction(async (manager) => {
            const [{ locked }] = await manager.query<{ locked: boolean }[]>(
                'SELECT pg_try_advisory_xact_lock($1) AS locked',
                [ticketTimersLockKey]
            );

            if (!locked) {
                return null;
            }

            const counts: string[] = [];

            for (const timer of ticketTimers) {
                const ticketList = await manager.find(Ticket, {
                    select: { id: true },
                    where: {
                        status: timer.fromStatus,
                        statusChangedOn: LessThan(new Date(Date.now() - timer.afterDays * dayMS))
                    }
                });

                if (ticketList.length) {
                    await manager.update(
                        Ticket,
                        { id: In(ticketList.map((ticket) => ticket.id)) },
                        { status: timer.toStatus, statusChangedOn: new Date() }
                    );
                    await manager.insert(
                        TicketEvent,
                        ticketList.map((ticket) => ({
                            actor: null,
                            fromValue: timer.fromStatus,
                            ticket,
                            toValue: timer.toStatus,
                            type: TicketEventType.StatusChanged
                        }))
                    );
                }

                if (timer.toStatus === TicketStatus.Closed) {
                    closedIDList.push(...ticketList.map((ticket) => ticket.id));
                }

                counts.push(`${timer.fromStatus} → ${timer.toStatus}: ${ticketList.length}`);
            }

            return counts;
        });

        if (!changedCounts) {
            this.logger.debug('Ticket timers skipped: another instance is running them', logContext);

            return null;
        }

        this.logger.log(`Ticket timers ran (${changedCounts.join(', ')})`, logContext);

        await this.notifyClosed(closedIDList);

        return changedCounts;
    }

    /** Creates a ticket with its first message and any attachments in `files`, by `creator`. A customer must belong to
     * the organization and is always the requester; anyone may set the type and priority. Platform staff must name the
     * requester, either someone in the organization or themselves, and may also set the assignee and tags, each tag
     * recorded with a "tag added" event. A customer's requester, assignee and tags are dropped rather than refused.
     * Uploaded attachments are deleted again if saving the ticket fails. Once it's saved, the requester is sent a receipt
     * and the assignee, if any, an alert.
     * @throws NotFoundException when the organization, department or assignee doesn't exist, or a customer doesn't
     * belong to the organization.
     * @throws BadRequestException when the requester, department or assignee isn't allowed. */
    async create(data: TicketCreateDTO, files: Express.Multer.File[] | undefined, creator: Account) {
        const logContext = 'TicketService-create';

        const isStaff = this.isPlatformRole(creator);

        if (!isStaff && (data.requesterID || data.assignedAccountID || data.tagIDList)) {
            this.logger.debug(`Staff-only fields dropped from ${creator.id}'s new ticket`, logContext);
        }

        const assignedAccountID = isStaff ? data.assignedAccountID : undefined;
        const tagIDList = isStaff ? data.tagIDList : undefined;

        const organization = await this.organizationRepository.findOne({
            select: { id: true },
            where: { id: data.organizationID, isActive: true }
        });

        if (!organization || (!isStaff && !(await this.findMembership(creator.id, organization.id)))) {
            this.logger.warn(`Ticket creation failed: organization ${data.organizationID} not available`, logContext);
            throw new NotFoundException('Organization not found.');
        }

        const requester = isStaff
            ? await this.findRequester(data.requesterID, organization.id, creator, logContext)
            : creator;
        const tagList = tagIDList ? await this.findTags([tagIDList].flat(), logContext) : [];
        const assignedDepartment = data.departmentID
            ? await this.findActiveDepartment(data.departmentID, logContext)
            : null;
        const assignedAccount = assignedAccountID
            ? await this.findAssignableAccount(assignedAccountID, logContext)
            : null;

        await this.assertAssignment(assignedDepartment, assignedAccount, logContext);

        const attachmentList = await this.uploadAttachments(files, creator);

        let ticketID: string;

        try {
            ticketID = await this.ticketRepository.manager.transaction(async (manager) => {
                const ticket = await manager.save(
                    manager.create(Ticket, {
                        assignedAccount,
                        assignedDepartment,
                        createdBy: creator,
                        organization,
                        priority: data.priority,
                        requester,
                        subject: data.subject,
                        tagList,
                        type: data.type
                    })
                );

                await manager.save(
                    manager.create(TicketMessage, { attachmentList, author: creator, body: data.body, ticket })
                );
                await manager.insert(TicketEvent, [
                    { actor: creator, ticket: { id: ticket.id }, type: TicketEventType.Created },
                    ...tagList.map((tag) => ({
                        actor: creator,
                        ticket: { id: ticket.id },
                        toValue: tag.slug,
                        type: TicketEventType.TagAdded
                    }))
                ]);

                return ticket.id;
            });
        } catch (error) {
            await this.discardAttachments(attachmentList);

            throw error;
        }

        this.logger.debug(`Ticket ${ticketID} created by ${creator.id}`, logContext);

        const created = await this.readOne(ticketID, creator);

        await this.ticketNotificationService.created(
            { assignedAccount, id: created.id, number: created.number, requester, subject: created.subject },
            creator
        );

        return created;
    }

    /** One page of the tickets `account` may see, most recently active first, filtered by `query`. Platform admins and
     * agents see every ticket; organization admins see their organizations' tickets; organization members see only
     * the ones they requested. The tag filter applies only to staff. `departmentID=mine` matches the active departments
     * `account` belongs to, and an account in none gets an empty page. */
    async readAll(query: TicketQueryDTO, account: Account) {
        const logContext = 'TicketService-readAll';

        const page = Math.max(Number(query.page) || 1, 1);
        const limit = Math.min(Number(query.limit) || 25, 100);
        const isStaff = this.isPlatformRole(account);

        const builder = this.ticketRepository
            .createQueryBuilder('ticket')
            .leftJoin('ticket.organization', 'organization')
            .addSelect(['organization.id', 'organization.name'])
            .leftJoin('ticket.requester', 'requester')
            .addSelect(['requester.firstName', 'requester.id', 'requester.lastName'])
            .leftJoin('ticket.assignedDepartment', 'assignedDepartment')
            .addSelect(['assignedDepartment.code', 'assignedDepartment.id', 'assignedDepartment.name'])
            .leftJoin('ticket.assignedAccount', 'assignedAccount')
            .addSelect(['assignedAccount.firstName', 'assignedAccount.id', 'assignedAccount.lastName'])
            .orderBy('ticket.updatedOn', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);

        if (!isStaff) {
            const membershipList = await this.membershipRepository.find({
                relations: { organization: true },
                select: { id: true, organization: { id: true }, role: true },
                where: { account: { id: account.id } }
            });

            if (!membershipList.length) {
                return { data: [], limit, page, total: 0 };
            }

            const managedIDList: string[] = [];
            const joinedIDList: string[] = [];

            for (const { organization, role } of membershipList) {
                (role === AccountRole.OrganizationAdmin ? managedIDList : joinedIDList).push(organization.id);
            }

            builder.andWhere(
                new Brackets((where) => {
                    if (managedIDList.length) {
                        where.orWhere('organization.id IN (:...managedIDList)', { managedIDList });
                    }

                    if (joinedIDList.length) {
                        where.orWhere('(organization.id IN (:...joinedIDList) AND requester.id = :accountID)', {
                            accountID: account.id,
                            joinedIDList
                        });
                    }
                })
            );
        }

        if (query.status === activeStatusFilter) {
            builder.andWhere('ticket.status NOT IN (:...finishedStatusList)', {
                finishedStatusList: finishedTicketStatuses
            });
        } else if (query.status) {
            builder.andWhere('ticket.status = :status', { status: query.status });
        }

        if (query.priority) {
            builder.andWhere('ticket.priority = :priority', { priority: query.priority });
        }

        if (query.type) {
            builder.andWhere('ticket.type = :type', { type: query.type });
        }

        if (query.departmentID === myDepartmentsFilter) {
            const departmentList = await this.departmentRepository.find({
                select: { id: true },
                where: { accountList: { id: account.id }, isActive: true }
            });

            if (!departmentList.length) {
                return { data: [], limit, page, total: 0 };
            }

            builder.andWhere('assignedDepartment.id IN (:...departmentIDList)', {
                departmentIDList: departmentList.map((department) => department.id)
            });
        } else if (query.departmentID) {
            if (!isUUID(query.departmentID)) {
                throw new BadRequestException('departmentID must be mine or a department ID.');
            }

            builder.andWhere('assignedDepartment.id = :departmentID', { departmentID: query.departmentID });
        }

        if (query.organizationID) {
            builder.andWhere('organization.id = :organizationID', { organizationID: query.organizationID });
        }

        if (query.requesterID) {
            builder.andWhere('requester.id = :requesterID', { requesterID: query.requesterID });
        }

        if (query.assignee === 'unassigned') {
            builder.andWhere('assignedAccount.id IS NULL');
        } else if (query.assignee === 'mine') {
            builder.andWhere('assignedAccount.id = :assigneeID', { assigneeID: account.id });
        } else if (query.assignee) {
            if (!isUUID(query.assignee)) {
                throw new BadRequestException('assignee must be unassigned, mine or an account ID.');
            }

            builder.andWhere('assignedAccount.id = :assigneeID', { assigneeID: query.assignee });
        }

        if (isStaff && query.tagID) {
            builder.innerJoin('ticket.tagList', 'filterTag', 'filterTag.id = :tagID', { tagID: query.tagID });
        }

        const search = query.search?.trim();

        if (search) {
            builder.andWhere(
                new Brackets((where) => {
                    where
                        .where('LOWER(ticket.subject) LIKE LOWER(:term)', { term: `%${search}%` })
                        .orWhere('CAST(ticket.number AS TEXT) = :number', { number: search.replace(/^#/, '') });
                })
            );
        }

        const [data, total] = await builder.getManyAndCount();

        this.logger.debug(`Ticket search returned ${data.length} of ${total} ticket(s) for ${account.id}`, logContext);

        return { data, limit, page, total };
    }

    /** The ticket with its messages and events, oldest first. Customers don't see internal notes, tags, or tag events;
     * staff see everything. Account and department events also name their values (see
     * {@link TicketService.nameEventValues}).
     * @throws NotFoundException when the ticket doesn't exist or `account` may not see it. */
    async readOne(ticketID: string, account: Account) {
        const logContext = 'TicketService-readOne';

        const ticket = await this.findVisibleTicket(ticketID, account, logContext);
        const isStaff = this.isPlatformRole(account);

        ticket.messageList = await this.ticketMessageRepository.find({
            order: { createdOn: 'ASC' },
            relations: { attachmentList: true, author: true },
            select: {
                attachmentList: { contentType: true, createdOn: true, fileName: true, id: true, size: true },
                author: accountSummarySelect,
                body: true,
                createdOn: true,
                id: true,
                isInternal: true,
                updatedOn: true
            },
            where: { ticket: { id: ticketID }, ...(isStaff ? {} : { isInternal: false }) }
        });

        const eventList = await this.ticketEventRepository.find({
            order: { createdOn: 'ASC' },
            relations: { actor: true },
            select: {
                actor: accountSummarySelect,
                createdOn: true,
                fromValue: true,
                id: true,
                toValue: true,
                type: true
            },
            where: { ticket: { id: ticketID }, ...(isStaff ? {} : { type: Not(In(staffOnlyEventTypes)) }) }
        });

        ticket.eventList = await this.nameEventValues(eventList);

        if (isStaff) {
            ticket.tagList = await this.loadTags(ticketID);
        }

        this.logger.debug(`Ticket ${ticketID} retrieved for ${account.id}`, logContext);

        return ticket;
    }

    /** Applies `data` to the ticket, by `actor`, recording an event for each change. Customers may change the
     * priority and close or reopen, and anything else they send is dropped; staff may change anything, including unlocking a ticket. Reopening a closed or locked ticket
     * clears a department that's been retired and an assignee who's no longer valid. Whenever the department or
     * assignee is set, the result must pair up: an assignee belongs to the ticket's department. Once it's saved, a new
     * assignee is emailed an alert, and the requester is told when the ticket is resolved or closed (not when staff
     * merely unlock it); nothing else about an update sends email.
     * @throws ForbiddenException when a customer asks for a status other than close or reopen.
     * @throws ConflictException when a customer changes a locked ticket.
     * @throws NotFoundException when the ticket, department, assignee or a tag doesn't exist, or `actor` may not see
     * the ticket.
     * @throws BadRequestException when the department or assignee isn't allowed. */
    async update(ticketID: string, data: TicketUpdateDTO, actor: Account) {
        const logContext = 'TicketService-update';

        const ticket = await this.findVisibleTicket(ticketID, actor, logContext);
        const isStaff = this.isPlatformRole(actor);

        if (!isStaff) {
            await this.assertWritable(ticket, actor, logContext);
        }

        const request = isStaff ? data : this.customerUpdateFields(ticket, data, actor, logContext);
        const changes = new TicketChanges(ticket, actor);

        if (request.status) {
            await this.applyStatus(changes, ticket.status, request.status);
        }

        if (request.priority) {
            changes.setPriority(request.priority);
        }

        if (request.type) {
            changes.setType(request.type);
        }

        if (request.departmentID !== undefined) {
            changes.setDepartment(
                request.departmentID ? await this.findActiveDepartment(request.departmentID, logContext) : null
            );
        }

        if (request.assignedAccountID !== undefined) {
            changes.setAccount(
                request.assignedAccountID
                    ? await this.findAssignableAccount(request.assignedAccountID, logContext)
                    : null
            );
        }

        if (request.departmentID !== undefined || request.assignedAccountID !== undefined) {
            await this.assertAssignment(changes.assignedDepartment, changes.assignedAccount, logContext);
        }

        if (request.tagIDList) {
            const currentTagList = await this.loadTags(ticketID);
            const nextTagList = await this.findTags(request.tagIDList, logContext);

            changes.addTags(nextTagList.filter((tag) => !currentTagList.some((current) => current.id === tag.id)));
            changes.removeTags(currentTagList.filter((tag) => !nextTagList.some((next) => next.id === tag.id)));
        }

        await this.ticketRepository.manager.transaction((manager) => changes.save(manager));

        this.logger.debug(`Ticket ${ticketID} updated by ${actor.id}`, logContext);

        await this.notifyUpdate(ticket, changes, request.status, actor);

        return this.readOne(ticketID, actor);
    }

    /** Moves the ticket from `fromStatus` to `toStatus`. When that reopens a finished ticket, an assignment that's no
     * longer valid is cleared too: a retired department (and its assignee) gets a "department archived" event, and an
     * assignee who's left the department or lost their platform role is unassigned. */
    private async applyStatus(changes: TicketChanges, fromStatus: TicketStatus, toStatus: TicketStatus) {
        changes.setStatus(toStatus);

        if (!finishedTicketStatuses.includes(fromStatus) || finishedTicketStatuses.includes(toStatus)) {
            return;
        }

        const department = changes.assignedDepartment;
        const account = changes.assignedAccount;

        if (department && !department.isActive) {
            changes.setDepartment(null, TicketEventType.DepartmentArchived);
            changes.setAccount(null);

            return;
        }

        if (!account) {
            return;
        }

        const isStillAssignable =
            this.isPlatformRole(account) && (!department || (await this.isDepartmentMember(department.id, account.id)));

        if (!isStillAssignable) {
            changes.setAccount(null);
        }
    }

    /** Checks a department and assignee pair: an assignee must belong to the department when there is one.
     * @throws BadRequestException when they don't pair up. */
    private async assertAssignment(department: Department | null, account: Account | null, logContext: string) {
        if (!department || !account || (await this.isDepartmentMember(department.id, account.id))) {
            return;
        }

        this.logger.warn(`Assignment refused: ${account.id} isn't in department ${department.id}`, logContext);
        throw new BadRequestException("The assignee must belong to the ticket's department.");
    }

    /** Refuses a customer's change to a ticket whose organization is deactivated. They can still read it.
     * @throws ForbiddenException when the organization is deactivated. */
    private async assertWritable(ticket: Ticket, account: Account, logContext: string) {
        if (!(await this.organizationRepository.exists({ where: { id: ticket.organization.id, isActive: true } }))) {
            this.logger.warn(`Change refused for ${account.id}: ticket ${ticket.id} is read only`, logContext);
            throw new ForbiddenException(deactivatedOrganizationMessage);
        }
    }

    /** Whether the ticket's requester may still see it, by the same rule as opening it (see {@link canViewTicket}). One
     * removed from the organization may not, and is told nothing more about it. */
    private async canStillView(ticket: Ticket, requester: Account) {
        const membership = this.isPlatformRole(requester)
            ? null
            : await this.findMembership(requester.id, ticket.organization.id);

        return canViewTicket(ticket, requester, membership?.role);
    }

    /** The part of `data` a customer may apply: the priority, and the status only to close the ticket or reopen a
     * resolved or closed one. Every other field is dropped. Nothing changes on a locked ticket.
     * @throws ForbiddenException when the status is anything but close or reopen.
     * @throws ConflictException when the ticket is locked. */
    private customerUpdateFields(
        ticket: Ticket,
        data: TicketUpdateDTO,
        actor: Account,
        logContext: string
    ): TicketUpdateDTO {
        const { priority, status, ...staffOnlyFields } = data;

        if (Object.values(staffOnlyFields).some((value) => value !== undefined)) {
            this.logger.debug(`Staff-only fields dropped from ${actor.id}'s ticket update`, logContext);
        }

        if (!priority && !status) {
            return {};
        }

        if (ticket.status === TicketStatus.Locked) {
            this.logger.warn(`Ticket update refused for ${actor.id}: ticket ${ticket.id} is locked`, logContext);
            throw new ConflictException('This ticket is locked. Please open a new ticket.');
        }

        if (status) {
            const isClosing = status === TicketStatus.Closed;
            const isReopening =
                status === TicketStatus.Open && [TicketStatus.Closed, TicketStatus.Resolved].includes(ticket.status);

            if (!isClosing && !isReopening) {
                this.logger.warn(`Ticket update refused for ${actor.id}: status ${status} not allowed`, logContext);
                throw new ForbiddenException('Customers can only close or reopen a ticket.');
            }
        }

        return { priority, status };
    }

    /** Deletes uploaded attachments again after the ticket or reply they belonged to couldn't be saved. */
    private async discardAttachments(attachmentList: Asset[]) {
        await Promise.all(attachmentList.map((asset) => this.assetsService.delete(asset)));
    }

    /** The active department with `departmentID`.
     * @throws NotFoundException when it doesn't exist.
     * @throws BadRequestException when it's been retired. */
    private async findActiveDepartment(departmentID: string, logContext: string) {
        const department = await this.departmentRepository.findOne({
            select: { code: true, id: true, isActive: true, name: true },
            where: { id: departmentID }
        });

        if (!department) {
            this.logger.warn(`Department not found with ID: ${departmentID}`, logContext);
            throw new NotFoundException('Department not found.');
        }

        if (!department.isActive) {
            this.logger.warn(`Department ${departmentID} refused: retired`, logContext);
            throw new BadRequestException('That department has been retired.');
        }

        return department;
    }

    /** The platform admin or agent with `accountID`, who tickets can be assigned to.
     * @throws NotFoundException when the account doesn't exist.
     * @throws BadRequestException when it doesn't have a platform role. */
    private async findAssignableAccount(accountID: string, logContext: string) {
        const account = await this.accountRepository.findOne({
            select: { ...accountSummarySelect, email: true, isActive: true, role: true },
            where: { id: accountID }
        });

        if (!account) {
            this.logger.warn(`Assignee not found with ID: ${accountID}`, logContext);
            throw new NotFoundException('Account not found.');
        }

        if (!this.isPlatformRole(account)) {
            this.logger.warn(`Assignee ${accountID} refused: not a platform role`, logContext);
            throw new BadRequestException('Tickets can only be assigned to platform admins and agents.');
        }

        return account;
    }

    /** The membership of the account with `accountID` in the organization with `organizationID`, or null when it
     * doesn't belong. */
    private findMembership(accountID: string, organizationID: string) {
        return this.membershipRepository.findOne({
            where: { account: { id: accountID }, organization: { id: organizationID } }
        });
    }

    /** `ticket` for the emails about it: its id, number and subject, with its requester and `assignee` loaded with the
     * email address, name and `isActive` the ticket views never select (they'd show a customer the assignee's
     * address). The requester is null when they can't see the ticket any more, so nothing is sent to them. Null
     * altogether when the requester can't be found. `ticket.organization` must be loaded. */
    private async findNotifiableTicket(ticket: Ticket, assignee: Account | null) {
        const accountList = await this.accountRepository.find({
            select: { email: true, firstName: true, id: true, isActive: true, lastName: true, role: true },
            where: { id: In([ticket.requester.id, ...(assignee ? [assignee.id] : [])]) }
        });
        const requester = accountList.find((account) => account.id === ticket.requester.id);

        if (!requester) {
            return null;
        }

        return {
            assignedAccount: accountList.find((account) => account.id === assignee?.id) ?? null,
            id: ticket.id,
            number: ticket.number,
            requester: (await this.canStillView(ticket, requester)) ? requester : null,
            subject: ticket.subject
        };
    }

    /** The requester a staff member named for a new ticket: `creator` themselves, or an account in the organization
     * with `organizationID`.
     * @throws BadRequestException when it's missing, or the account isn't in the organization. */
    private async findRequester(
        requesterID: string | undefined,
        organizationID: string,
        creator: Account,
        logContext: string
    ) {
        if (!requesterID) {
            throw new BadRequestException('Staff must name the requester.');
        }

        if (requesterID === creator.id) {
            return creator;
        }

        const requester = await this.accountRepository.findOne({
            select: { ...accountSummarySelect, email: true, isActive: true },
            where: { id: requesterID, membershipList: { organization: { id: organizationID } } }
        });

        if (!requester) {
            this.logger.warn(`Requester ${requesterID} refused: not in organization ${organizationID}`, logContext);
            throw new BadRequestException("The requester must belong to the ticket's organization.");
        }

        return requester;
    }

    /** The tags with `tagIDList`, each once.
     * @throws NotFoundException when any of them doesn't exist. */
    private async findTags(tagIDList: string[], logContext: string) {
        const uniqueIDList = [...new Set(tagIDList)];

        if (!uniqueIDList.length) {
            return [];
        }

        const tagList = await this.tagRepository.find({ where: { id: In(uniqueIDList) } });

        if (tagList.length !== uniqueIDList.length) {
            this.logger.warn(`Tag update failed: ${uniqueIDList.length - tagList.length} tag(s) not found`, logContext);
            throw new NotFoundException('Tag not found.');
        }

        return tagList;
    }

    /** The ticket with `ticketID`, as {@link ticketDetailSelect} loads it, if `account` may see it (see
     * {@link canViewTicket}). A ticket the account may not see gets the same 404 as one that doesn't exist.
     * @throws NotFoundException when it doesn't exist or `account` may not see it. */
    private async findVisibleTicket(ticketID: string, account: Account, logContext: string) {
        const ticket = await this.ticketRepository.findOne({
            relations: {
                assignedAccount: true,
                assignedDepartment: true,
                createdBy: true,
                organization: true,
                requester: true
            },
            select: ticketDetailSelect,
            where: { id: ticketID }
        });

        const membership =
            !ticket || this.isPlatformRole(account)
                ? null
                : await this.findMembership(account.id, ticket.organization.id);

        if (!ticket || !canViewTicket(ticket, account, membership?.role)) {
            this.logger.warn(`Ticket ${ticketID} not shown to ${account.id}: missing or not allowed`, logContext);
            throw new NotFoundException('Ticket not found.');
        }

        return ticket;
    }

    /** Whether the account with `accountID` belongs to the department with `departmentID`. */
    private isDepartmentMember(departmentID: string, accountID: string) {
        return this.departmentRepository.exists({ where: { id: departmentID, accountList: { id: accountID } } });
    }

    /** Whether `account` is a platform admin or agent. */
    private isPlatformRole(account: Account) {
        return !!account.role && platformRoles.includes(account.role);
    }

    /** Adds `fromLabel` and `toLabel` to account and department events, naming the person or department each ID refers
     * to, so the activity can be read without further requests. A value that's empty, or no longer matches anything,
     * gets null. One query for all the accounts and one for all the departments, each skipped when not needed. */
    private async nameEventValues(eventList: TicketEvent[]) {
        /** The IDs held by the events of these types. */
        const valuesOf = (types: TicketEventType[]) => [
            ...new Set(
                eventList
                    .filter((event) => types.includes(event.type))
                    .flatMap((event) => [event.fromValue, event.toValue])
                    .filter((value): value is string => !!value)
            )
        ];

        const accountIDList = valuesOf([TicketEventType.AccountChanged]);
        const departmentIDList = valuesOf(departmentEventTypes);

        const accountList = accountIDList.length
            ? await this.accountRepository.find({ select: accountSummarySelect, where: { id: In(accountIDList) } })
            : [];
        const departmentList = departmentIDList.length
            ? await this.departmentRepository.find({
                  select: { id: true, name: true },
                  where: { id: In(departmentIDList) }
              })
            : [];

        const names = new Map<string, string>([
            ...accountList.map((account): [string, string] => [account.id, `${account.firstName} ${account.lastName}`]),
            ...departmentList.map((department): [string, string] => [department.id, department.name])
        ]);

        return eventList.map((event) =>
            event.type === TicketEventType.AccountChanged || departmentEventTypes.includes(event.type)
                ? Object.assign(event, {
                      fromLabel: names.get(event.fromValue ?? '') ?? null,
                      toLabel: names.get(event.toValue ?? '') ?? null
                  })
                : event
        );
    }

    /** Tells the requester of each ticket in `ticketIDList` that the timer sweep closed it. Does nothing for an empty
     * list. */
    private async notifyClosed(ticketIDList: string[]) {
        if (!ticketIDList.length) {
            return;
        }

        const ticketList = await this.ticketRepository.find({
            relations: { organization: true, requester: true },
            select: {
                id: true,
                number: true,
                organization: { id: true },
                requester: { email: true, firstName: true, id: true, isActive: true, lastName: true, role: true },
                subject: true
            },
            where: { id: In(ticketIDList) }
        });

        for (const ticket of ticketList) {
            if (!(await this.canStillView(ticket, ticket.requester))) {
                continue;
            }

            await this.ticketNotificationService.statusChanged(
                {
                    assignedAccount: null,
                    id: ticket.id,
                    number: ticket.number,
                    requester: ticket.requester,
                    subject: ticket.subject
                },
                TicketStatus.Closed,
                null
            );
        }
    }

    /** Emails about a saved update: the ticket's new assignee, if the assignment changed to someone, and the
     * requester, if `status` moved the ticket to resolved or closed. Unlocking a locked ticket isn't announced. Nothing
     * is looked up when neither applies. */
    private async notifyUpdate(
        ticket: Ticket,
        changes: TicketChanges,
        status: TicketStatus | undefined,
        actor: Account
    ) {
        const isAssigned = !!changes.assignedAccount && changes.assignedAccount.id !== ticket.assignedAccount?.id;
        const isAnnounced =
            !!status &&
            status !== ticket.status &&
            ticket.status !== TicketStatus.Locked &&
            announcedTicketStatuses.includes(status);

        if (!isAssigned && !isAnnounced) {
            return;
        }

        const notifiable = await this.findNotifiableTicket(ticket, changes.assignedAccount);

        if (!notifiable) {
            return;
        }

        if (isAssigned) {
            await this.ticketNotificationService.assigned(notifiable, actor);
        }

        if (isAnnounced) {
            await this.ticketNotificationService.statusChanged(notifiable, status, actor);
        }
    }

    /** The tags currently on the ticket with `ticketID`. */
    private loadTags(ticketID: string) {
        return this.ticketRepository.createQueryBuilder().relation(Ticket, 'tagList').of(ticketID).loadMany<Tag>();
    }

    /** Stores each file in `files` as a ticket attachment, uploaded by `uploadedBy`. If any one is refused, the ones
     * already stored are deleted again before the error is passed on, so a failed request leaves nothing behind. */
    private async uploadAttachments(files: Express.Multer.File[] | undefined, uploadedBy: Account) {
        const attachmentList: Asset[] = [];

        try {
            for (const file of files ?? []) {
                attachmentList.push(await this.assetsService.upload(file, AssetsService.attachmentRules, uploadedBy));
            }
        } catch (error) {
            await this.discardAttachments(attachmentList);

            throw error;
        }

        return attachmentList;
    }
}
