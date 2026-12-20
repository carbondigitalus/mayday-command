// Core Modules
import { Readable } from 'node:stream';

// NPM Modules
import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
    UnsupportedMediaTypeException
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { Brackets, In, LessThan, Not } from 'typeorm';

// Shared Modules
import { activeStatusFilter, myTeamsFilter } from '@mayday-command/utils/constants/ticket.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import AssetsService from 'src/assets/assets.service';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import Team from 'src/database/team.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import TicketMessage from 'src/database/ticket-message.entity';
import TicketTag from 'src/database/ticket-tag.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';
import TicketNotificationService from 'src/ticket/ticket-notification.service';
import TicketService from 'src/ticket/ticket.service';
import deactivatedOrganizationMessage from 'src/utils/constants/deactivated-organization';

describe('TicketService', () => {
    let service: TicketService;
    let accountRepository: { find: jest.Mock; findOne: jest.Mock };
    let membershipRepository: { find: jest.Mock; findOne: jest.Mock };
    let teamRepository: { exists: jest.Mock; find: jest.Mock; findOne: jest.Mock };
    let organizationRepository: { exists: jest.Mock; find: jest.Mock; findOne: jest.Mock };
    let ticketTagRepository: { find: jest.Mock };
    let ticketRepository: {
        createQueryBuilder: jest.Mock;
        find: jest.Mock;
        findOne: jest.Mock;
        manager: { transaction: jest.Mock };
    };
    let ticketEventRepository: { find: jest.Mock };
    let ticketMessageRepository: { find: jest.Mock };
    let assetsService: { delete: jest.Mock; upload: jest.Mock };
    let notifications: { assigned: jest.Mock; created: jest.Mock; replied: jest.Mock; statusChanged: jest.Mock };
    /** The transaction's entity manager. */
    let manager: {
        create: jest.Mock;
        createQueryBuilder: jest.Mock;
        find: jest.Mock;
        insert: jest.Mock;
        query: jest.Mock;
        save: jest.Mock;
        update: jest.Mock;
    };
    /** The ticket tag relation builder, used both to load a ticket's ticket tags and to change them. */
    let ticketTagRelation: { addAndRemove: jest.Mock; loadMany: jest.Mock; of: jest.Mock };
    /** The chainable builder behind `GET /ticket`. */
    let listBuilder: Record<string, jest.Mock>;

    const agent = Object.assign(new Account(), { id: 'agent-1', role: AccountRole.PlatformAgent });
    const otherAgent = Object.assign(new Account(), { id: 'agent-2', role: AccountRole.PlatformAgent });
    const customer = Object.assign(new Account(), { id: 'cust-1', role: null });
    const otherCustomer = Object.assign(new Account(), { id: 'cust-2', role: null });
    const organizationAdmin = Object.assign(new Account(), { id: 'oadmin-1', role: null });
    const buildings = Object.assign(new Team(), { code: 'buildings', id: 'team-1', isActive: true });

    /** A fresh copy of ticket 1, requested by `customer` in org-1, with `overrides` applied. */
    const buildTicket = (overrides: Partial<Ticket> = {}) =>
        Object.assign(new Ticket(), {
            assignedAccount: null,
            assignedTeam: null,
            id: 'ticket-1',
            number: 1042,
            organization: Object.assign(new Organization(), { id: 'org-1' }),
            priority: TicketPriority.Normal,
            requester: customer,
            status: TicketStatus.Open,
            subject: 'Leak in unit 4B',
            type: TicketType.General,
            ...overrides
        });

    /** The events inserted for the ticket, without the actor and ticket every event shares. */
    const insertedEventTypes = () =>
        manager.insert.mock.calls
            .filter(([entity]) => entity === TicketEvent)
            .flatMap(([, events]: [unknown, { type: TicketEventType }[] | { type: TicketEventType }]) =>
                [events].flat().map((event) => event.type)
            );

    /** An uploaded file as multer hands it over. */
    const file = (originalname: string): Express.Multer.File => ({
        buffer: Buffer.from('text'),
        destination: '',
        encoding: '7bit',
        fieldname: 'files',
        filename: '',
        mimetype: 'text/plain',
        originalname,
        path: '',
        size: 4,
        stream: Readable.from([])
    });

    beforeEach(async () => {
        ticketTagRelation = { addAndRemove: jest.fn(), loadMany: jest.fn().mockResolvedValue([]), of: jest.fn() };
        ticketTagRelation.of.mockReturnValue(ticketTagRelation);
        const relationRoot = { relation: jest.fn().mockReturnValue(ticketTagRelation) };

        listBuilder = {};
        for (const method of ['addSelect', 'andWhere', 'innerJoin', 'leftJoin', 'orderBy', 'skip', 'take']) {
            listBuilder[method] = jest.fn().mockReturnValue(listBuilder);
        }
        listBuilder.getManyAndCount = jest.fn().mockResolvedValue([[], 0]);

        manager = {
            create: jest.fn((_entity: unknown, data: object) => data),
            createQueryBuilder: jest.fn().mockReturnValue(relationRoot),
            find: jest.fn().mockResolvedValue([]),
            insert: jest.fn(),
            query: jest.fn().mockResolvedValue([{ locked: true }]),
            save: jest.fn((data: object) => Promise.resolve({ id: 'ticket-1', ...data })),
            update: jest.fn()
        };
        accountRepository = {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn()
        };
        /** Everyone but staff belongs to org-1: `organizationAdmin` as its admin, the rest as members. */
        const membershipOf = (accountID: string) => ({
            organization: { id: 'org-1' },
            role: accountID === organizationAdmin.id ? AccountRole.OrganizationAdmin : AccountRole.OrganizationMember
        });
        membershipRepository = {
            find: jest.fn(({ where }) => Promise.resolve([membershipOf(where.account.id)])),
            findOne: jest.fn(({ where }) => Promise.resolve(membershipOf(where.account.id)))
        };
        teamRepository = {
            exists: jest.fn().mockResolvedValue(true),
            find: jest.fn(),
            findOne: jest.fn().mockResolvedValue(buildings)
        };
        organizationRepository = {
            exists: jest.fn().mockResolvedValue(true),
            find: jest.fn().mockResolvedValue([{ id: 'org-1' }]),
            findOne: jest.fn().mockResolvedValue({ id: 'org-1' })
        };
        ticketTagRepository = { find: jest.fn().mockResolvedValue([]) };
        ticketRepository = {
            createQueryBuilder: jest.fn((alias?: string) => (alias ? listBuilder : relationRoot)),
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn(() => Promise.resolve(buildTicket())),
            manager: { transaction: jest.fn((work: (transactionManager: typeof manager) => unknown) => work(manager)) }
        };
        ticketEventRepository = { find: jest.fn().mockResolvedValue([]) };
        ticketMessageRepository = { find: jest.fn().mockResolvedValue([]) };
        assetsService = {
            delete: jest.fn(),
            upload: jest.fn((uploaded: Express.Multer.File) =>
                Promise.resolve({ id: `asset-${uploaded.originalname}` })
            )
        };

        notifications = {
            assigned: jest.fn(),
            created: jest.fn(),
            replied: jest.fn(),
            statusChanged: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TicketService,
                { provide: getRepositoryToken(Account), useValue: accountRepository },
                { provide: getRepositoryToken(Membership), useValue: membershipRepository },
                { provide: getRepositoryToken(Organization), useValue: organizationRepository },
                { provide: getRepositoryToken(TicketTag), useValue: ticketTagRepository },
                { provide: getRepositoryToken(Team), useValue: teamRepository },
                { provide: getRepositoryToken(Ticket), useValue: ticketRepository },
                { provide: getRepositoryToken(TicketEvent), useValue: ticketEventRepository },
                { provide: getRepositoryToken(TicketMessage), useValue: ticketMessageRepository },
                { provide: AssetsService, useValue: assetsService },
                { provide: LoggerService, useValue: { debug: jest.fn(), log: jest.fn(), warn: jest.fn() } },
                { provide: TicketNotificationService, useValue: notifications }
            ]
        }).compile();

        service = module.get(TicketService);
    });

    describe('create', () => {
        const data = {
            body: 'Water is coming through the ceiling.',
            organizationID: 'org-1',
            subject: 'Leak in unit 4B'
        };

        it('creates a customer ticket with them as requester, keeping the priority and type they chose', async () => {
            await service.create(
                { ...data, priority: TicketPriority.Urgent, type: TicketType.Incident },
                undefined,
                customer
            );

            expect(manager.create).toHaveBeenCalledWith(
                Ticket,
                expect.objectContaining({
                    createdBy: customer,
                    priority: TicketPriority.Urgent,
                    requester: customer,
                    subject: 'Leak in unit 4B',
                    type: TicketType.Incident
                })
            );
            expect(manager.create).toHaveBeenCalledWith(
                TicketMessage,
                expect.objectContaining({ author: customer, body: data.body })
            );
            expect(insertedEventTypes()).toEqual([TicketEventType.Created]);
        });

        it("drops a customer's requester, assignee and ticket tags instead of refusing the ticket", async () => {
            await service.create(
                { ...data, assignedAccountID: 'agent-1', requesterID: 'cust-2', ticketTagIDList: ['ticket-tag-1'] },
                undefined,
                customer
            );

            expect(accountRepository.findOne).not.toHaveBeenCalled();
            expect(ticketTagRepository.find).not.toHaveBeenCalled();
            expect(manager.create).toHaveBeenCalledWith(
                Ticket,
                expect.objectContaining({ assignedAccount: null, requester: customer, ticketTagList: [] })
            );
        });

        it('lets a customer pick an active team', async () => {
            await service.create({ ...data, teamID: 'team-1' }, undefined, customer);

            expect(manager.create).toHaveBeenCalledWith(Ticket, expect.objectContaining({ assignedTeam: buildings }));
        });

        it('refuses a retired team (400)', async () => {
            teamRepository.findOne.mockResolvedValue({ ...buildings, isActive: false });

            await expect(service.create({ ...data, teamID: 'team-1' }, undefined, customer)).rejects.toThrow(
                BadRequestException
            );
        });

        it('answers a customer outside the organization with the same 404 as a missing one', async () => {
            membershipRepository.findOne.mockResolvedValue(null);

            await expect(service.create(data, undefined, customer)).rejects.toThrow(
                new NotFoundException('Organization not found.')
            );
            expect(manager.save).not.toHaveBeenCalled();
        });

        it('requires staff to name the requester (400)', async () => {
            await expect(service.create(data, undefined, agent)).rejects.toThrow(
                new BadRequestException('Staff must name the requester.')
            );
        });

        it('lets staff name themselves as the requester', async () => {
            await service.create({ ...data, requesterID: 'agent-1' }, undefined, agent);

            expect(accountRepository.findOne).not.toHaveBeenCalled();
            expect(manager.create).toHaveBeenCalledWith(Ticket, expect.objectContaining({ requester: agent }));
        });

        it("refuses a requester outside the ticket's organization (400)", async () => {
            accountRepository.findOne.mockResolvedValue(null);

            await expect(service.create({ ...data, requesterID: 'cust-9' }, undefined, agent)).rejects.toThrow(
                BadRequestException
            );
        });

        it('lets staff set the assignee and ticket tags, recording a ticket-tag-added event per ticket tag', async () => {
            accountRepository.findOne.mockResolvedValueOnce(customer).mockResolvedValueOnce(otherAgent);
            ticketTagRepository.find.mockResolvedValue([{ id: 'ticket-tag-1', slug: 'needs-parts' }]);

            await service.create(
                { ...data, assignedAccountID: 'agent-2', requesterID: 'cust-1', ticketTagIDList: 'ticket-tag-1' },
                undefined,
                agent
            );

            expect(ticketTagRepository.find).toHaveBeenCalledWith({ where: { id: In(['ticket-tag-1']) } });
            expect(manager.create).toHaveBeenCalledWith(
                Ticket,
                expect.objectContaining({
                    assignedAccount: otherAgent,
                    ticketTagList: [{ id: 'ticket-tag-1', slug: 'needs-parts' }]
                })
            );
            expect(manager.insert).toHaveBeenCalledWith(TicketEvent, [
                expect.objectContaining({ type: TicketEventType.Created }),
                expect.objectContaining({ toValue: 'needs-parts', type: TicketEventType.TicketTagAdded })
            ]);
        });

        it("refuses an assignee outside the ticket's team (400)", async () => {
            accountRepository.findOne.mockResolvedValueOnce(customer).mockResolvedValueOnce(otherAgent);
            teamRepository.exists.mockResolvedValue(false);

            await expect(
                service.create(
                    { ...data, assignedAccountID: 'agent-2', teamID: 'team-1', requesterID: 'cust-1' },
                    undefined,
                    agent
                )
            ).rejects.toThrow(new BadRequestException("The assignee must belong to the ticket's team."));
        });

        it('stores attachments with the attachment rules and links them to the first message', async () => {
            await service.create(data, [file('a.txt'), file('b.txt')], customer);

            expect(assetsService.upload).toHaveBeenCalledWith(
                expect.objectContaining({ originalname: 'a.txt' }),
                AssetsService.attachmentRules,
                customer
            );
            expect(manager.create).toHaveBeenCalledWith(
                TicketMessage,
                expect.objectContaining({ attachmentList: [{ id: 'asset-a.txt' }, { id: 'asset-b.txt' }] })
            );
        });

        it("passes the saved ticket, its requester and the creator on, so the requester's receipt is sent", async () => {
            await service.create(data, undefined, customer);

            expect(notifications.created).toHaveBeenCalledTimes(1);
            expect(notifications.created).toHaveBeenCalledWith(
                {
                    assignedAccount: null,
                    id: 'ticket-1',
                    number: 1042,
                    requester: customer,
                    subject: 'Leak in unit 4B'
                },
                customer
            );
        });

        it('passes the assignee on when staff open the ticket assigned, and the requester they named', async () => {
            accountRepository.findOne.mockResolvedValueOnce(customer).mockResolvedValueOnce(otherAgent);

            await service.create({ ...data, assignedAccountID: 'agent-2', requesterID: 'cust-1' }, undefined, agent);

            expect(notifications.created).toHaveBeenCalledWith(
                expect.objectContaining({ assignedAccount: otherAgent, requester: customer }),
                agent
            );
        });

        it('asks for the fields the emails need when it looks up the requester and the assignee', async () => {
            accountRepository.findOne.mockResolvedValueOnce(customer).mockResolvedValueOnce(otherAgent);

            await service.create({ ...data, assignedAccountID: 'agent-2', requesterID: 'cust-1' }, undefined, agent);

            expect(accountRepository.findOne).toHaveBeenNthCalledWith(
                1,
                expect.objectContaining({ select: expect.objectContaining({ email: true, isActive: true }) })
            );
            expect(accountRepository.findOne).toHaveBeenNthCalledWith(
                2,
                expect.objectContaining({ select: expect.objectContaining({ email: true, isActive: true }) })
            );
        });

        it('sends no email when the ticket cannot be saved', async () => {
            manager.save.mockRejectedValue(new Error('database down'));

            await expect(service.create(data, undefined, customer)).rejects.toThrow('database down');
            expect(notifications.created).not.toHaveBeenCalled();
        });

        it('deletes the stored attachments again when the ticket cannot be saved', async () => {
            manager.save.mockRejectedValue(new Error('database down'));

            await expect(service.create(data, [file('a.txt')], customer)).rejects.toThrow('database down');
            expect(assetsService.delete).toHaveBeenCalledWith({ id: 'asset-a.txt' });
        });

        it('deletes the attachments already stored when a later one is refused', async () => {
            assetsService.upload
                .mockResolvedValueOnce({ id: 'asset-a.txt' })
                .mockRejectedValueOnce(new UnsupportedMediaTypeException());

            await expect(service.create(data, [file('a.txt'), file('b.exe')], customer)).rejects.toThrow(
                UnsupportedMediaTypeException
            );
            expect(assetsService.delete).toHaveBeenCalledWith({ id: 'asset-a.txt' });
            expect(manager.save).not.toHaveBeenCalled();
        });
    });

    describe('readAll', () => {
        /** The conditions inside the membership scope the list query was given. */
        const scopeConditions = () => {
            const [scope] = listBuilder.andWhere.mock.calls.find(([condition]) => condition instanceof Brackets);
            const where = { orWhere: jest.fn() };

            scope.whereFactory(where);

            return where.orWhere.mock.calls;
        };

        it('scopes an organization member to tickets they requested in their organizations', async () => {
            await service.readAll({}, customer);

            expect(scopeConditions()).toEqual([
                [
                    '(organization.id IN (:...joinedIDList) AND requester.id = :accountID)',
                    { accountID: 'cust-1', joinedIDList: ['org-1'] }
                ]
            ]);
        });

        it('scopes an organization admin to every ticket in their organizations', async () => {
            await service.readAll({}, organizationAdmin);

            expect(scopeConditions()).toEqual([
                ['organization.id IN (:...managedIDList)', { managedIDList: ['org-1'] }]
            ]);
        });

        it('scopes each organization by the role held there', async () => {
            membershipRepository.find.mockResolvedValue([
                { organization: { id: 'org-1' }, role: AccountRole.OrganizationAdmin },
                { organization: { id: 'org-2' }, role: AccountRole.OrganizationMember }
            ]);

            await service.readAll({}, organizationAdmin);

            expect(scopeConditions()).toEqual([
                ['organization.id IN (:...managedIDList)', { managedIDList: ['org-1'] }],
                [
                    '(organization.id IN (:...joinedIDList) AND requester.id = :accountID)',
                    { accountID: 'oadmin-1', joinedIDList: ['org-2'] }
                ]
            ]);
        });

        it('returns an empty page, without querying, for a customer in no organization', async () => {
            membershipRepository.find.mockResolvedValue([]);

            await expect(service.readAll({}, customer)).resolves.toEqual({ data: [], limit: 25, page: 1, total: 0 });
            expect(listBuilder.getManyAndCount).not.toHaveBeenCalled();
        });

        it('does not scope platform staff', async () => {
            await service.readAll({}, agent);

            expect(membershipRepository.find).not.toHaveBeenCalled();
            expect(listBuilder.andWhere).not.toHaveBeenCalled();
        });

        it('pages 25 at a time by default and at most 100, most recently active first', async () => {
            await service.readAll({ limit: '500', page: '3' }, agent);

            expect(listBuilder.orderBy).toHaveBeenCalledWith('ticket.updatedOn', 'DESC');
            expect(listBuilder.take).toHaveBeenCalledWith(100);
            expect(listBuilder.skip).toHaveBeenCalledWith(200);
        });

        it('filters by one status', async () => {
            await service.readAll({ status: TicketStatus.Pending }, agent);

            expect(listBuilder.andWhere).toHaveBeenCalledWith('ticket.status = :status', {
                status: TicketStatus.Pending
            });
        });

        it('filters by active to leave out closed and locked tickets', async () => {
            await service.readAll({ status: activeStatusFilter }, agent);

            expect(listBuilder.andWhere).toHaveBeenCalledWith('ticket.status NOT IN (:...finishedStatusList)', {
                finishedStatusList: [TicketStatus.Closed, TicketStatus.Locked]
            });
            expect(listBuilder.andWhere).not.toHaveBeenCalledWith('ticket.status = :status', expect.anything());
        });

        it('filters by unassigned, mine, or an agent', async () => {
            await service.readAll({ assignee: 'unassigned' }, agent);
            await service.readAll({ assignee: 'mine' }, agent);
            await service.readAll({ assignee: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e' }, agent);

            expect(listBuilder.andWhere).toHaveBeenCalledWith('assignedAccount.id IS NULL');
            expect(listBuilder.andWhere).toHaveBeenCalledWith('assignedAccount.id = :assigneeID', {
                assigneeID: 'agent-1'
            });
            expect(listBuilder.andWhere).toHaveBeenCalledWith('assignedAccount.id = :assigneeID', {
                assigneeID: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e'
            });
        });

        it('refuses an assignee filter that is none of those (400)', async () => {
            await expect(service.readAll({ assignee: 'someone' }, agent)).rejects.toThrow(BadRequestException);
        });

        it('filters by one team', async () => {
            const teamID = '3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f';

            await service.readAll({ teamID }, agent);

            expect(listBuilder.andWhere).toHaveBeenCalledWith('assignedTeam.id = :teamID', {
                teamID
            });
            expect(teamRepository.find).not.toHaveBeenCalled();
        });

        it('refuses a team filter that is neither mine nor a team ID (400)', async () => {
            await expect(service.readAll({ teamID: 'team-1' }, agent)).rejects.toThrow(BadRequestException);
        });

        it("filters by all of the account's active teams for mine", async () => {
            teamRepository.find.mockResolvedValue([{ id: 'team-1' }, { id: 'team-2' }]);

            await service.readAll({ teamID: myTeamsFilter }, agent);

            expect(teamRepository.find).toHaveBeenCalledWith({
                select: { id: true },
                where: { accountList: { id: agent.id }, isActive: true }
            });
            expect(listBuilder.andWhere).toHaveBeenCalledWith('assignedTeam.id IN (:...teamIDList)', {
                teamIDList: ['team-1', 'team-2']
            });
        });

        it('returns an empty page, without querying tickets, for mine when the account is in no team', async () => {
            teamRepository.find.mockResolvedValue([]);

            await expect(service.readAll({ teamID: myTeamsFilter, page: '2' }, agent)).resolves.toEqual({
                data: [],
                limit: 25,
                page: 2,
                total: 0
            });
            expect(listBuilder.getManyAndCount).not.toHaveBeenCalled();
        });

        it('filters by ticket tag for staff, and ignores the ticket tag filter for customers', async () => {
            await service.readAll({ ticketTagID: 'ticket-tag-1' }, agent);
            await service.readAll({ ticketTagID: 'ticket-tag-1' }, customer);

            expect(listBuilder.innerJoin).toHaveBeenCalledTimes(1);
            expect(listBuilder.innerJoin).toHaveBeenCalledWith(
                'ticket.ticketTagList',
                'filterTicketTag',
                'filterTicketTag.id = :ticketTagID',
                {
                    ticketTagID: 'ticket-tag-1'
                }
            );
        });
    });

    describe('readOne', () => {
        it('hides internal notes, ticket tags and ticket tag events from a customer', async () => {
            const ticket = await service.readOne('ticket-1', customer);

            expect(ticketMessageRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({ where: { isInternal: false, ticket: { id: 'ticket-1' } } })
            );
            expect(ticketEventRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: {
                        ticket: { id: 'ticket-1' },
                        type: Not(In([TicketEventType.TicketTagAdded, TicketEventType.TicketTagRemoved]))
                    }
                })
            );
            expect(ticketTagRelation.loadMany).not.toHaveBeenCalled();
            expect(ticket.ticketTagList).toBeUndefined();
        });

        it('shows staff everything, including the ticket tags', async () => {
            ticketTagRelation.loadMany.mockResolvedValue([{ id: 'ticket-tag-1' }]);

            const ticket = await service.readOne('ticket-1', agent);

            expect(ticketMessageRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({ where: { ticket: { id: 'ticket-1' } } })
            );
            expect(ticket.ticketTagList).toEqual([{ id: 'ticket-tag-1' }]);
        });

        it('names the people and teams in account and team events, with one query each', async () => {
            ticketEventRepository.find.mockResolvedValue([
                { fromValue: null, toValue: 'agent-1', type: TicketEventType.AccountChanged },
                { fromValue: 'agent-1', toValue: 'gone', type: TicketEventType.AccountChanged },
                { fromValue: null, toValue: 'team-1', type: TicketEventType.TeamChanged },
                { fromValue: 'team-1', toValue: null, type: TicketEventType.TeamArchived },
                { fromValue: 'open', toValue: 'closed', type: TicketEventType.StatusChanged }
            ]);
            accountRepository.find.mockResolvedValue([{ firstName: 'Ada', id: 'agent-1', lastName: 'Agent' }]);
            teamRepository.find.mockResolvedValue([{ id: 'team-1', name: 'Buildings' }]);

            const ticket = await service.readOne('ticket-1', agent);

            expect(ticket.eventList).toEqual([
                expect.objectContaining({ fromLabel: null, toLabel: 'Ada Agent' }),
                expect.objectContaining({ fromLabel: 'Ada Agent', toLabel: null }),
                expect.objectContaining({ fromLabel: null, toLabel: 'Buildings' }),
                expect.objectContaining({ fromLabel: 'Buildings', toLabel: null }),
                { fromValue: 'open', toValue: 'closed', type: TicketEventType.StatusChanged }
            ]);
            expect(accountRepository.find).toHaveBeenCalledTimes(1);
            expect(accountRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: In(['agent-1', 'gone']) } })
            );
            expect(teamRepository.find).toHaveBeenCalledTimes(1);
            expect(teamRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: In(['team-1']) } })
            );
        });

        it('looks nothing up when no event holds an ID', async () => {
            await service.readOne('ticket-1', agent);

            expect(accountRepository.find).not.toHaveBeenCalled();
            expect(teamRepository.find).not.toHaveBeenCalled();
        });

        it("answers another member's ticket with the same 404 as a missing one", async () => {
            await expect(service.readOne('ticket-1', otherCustomer)).rejects.toThrow(
                new NotFoundException('Ticket not found.')
            );
        });

        it('lets an organization admin see any ticket in their organization', async () => {
            await expect(service.readOne('ticket-1', organizationAdmin)).resolves.toEqual(
                expect.objectContaining({ id: 'ticket-1' })
            );
        });

        it('answers a missing ticket with 404', async () => {
            ticketRepository.findOne.mockResolvedValue(null);

            await expect(service.readOne('ticket-9', agent)).rejects.toThrow(NotFoundException);
        });
    });

    describe('addMessage', () => {
        it('reopens a ticket the customer was waiting on when they reply', async () => {
            ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Pending }));

            await service.addMessage('ticket-1', { body: 'Here are the photos.' }, undefined, customer);

            expect(manager.update).toHaveBeenCalledWith(
                Ticket,
                'ticket-1',
                expect.objectContaining({ status: TicketStatus.Open })
            );
            expect(insertedEventTypes()).toEqual([TicketEventType.StatusChanged]);
        });

        it.each([TicketStatus.Resolved, TicketStatus.Closed])(
            'reopens a %s ticket when the customer replies',
            async (status) => {
                ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status }));

                await service.addMessage('ticket-1', { body: 'It broke again.' }, undefined, customer);

                expect(manager.update).toHaveBeenCalledWith(
                    Ticket,
                    'ticket-1',
                    expect.objectContaining({ status: TicketStatus.Open })
                );
            }
        );

        it("leaves the status alone on a staff reply, and only touches the ticket's activity time", async () => {
            ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Pending }));

            await service.addMessage('ticket-1', { body: 'Any update?' }, undefined, agent);

            expect(manager.update).toHaveBeenCalledWith(Ticket, 'ticket-1', { updatedOn: expect.any(Date) });
            expect(insertedEventTypes()).toEqual([]);
        });

        it('lets staff write an internal note', async () => {
            await service.addMessage(
                'ticket-1',
                { body: 'Vendor quote attached.', isInternal: 'true' },
                undefined,
                agent
            );

            expect(manager.create).toHaveBeenCalledWith(TicketMessage, expect.objectContaining({ isInternal: true }));
        });

        describe('emails', () => {
            const requesterAccount = {
                email: 'cust@example.com',
                firstName: 'Cora',
                id: 'cust-1',
                isActive: true,
                lastName: 'Customer'
            };
            const assigneeAccount = {
                email: 'agent@example.com',
                firstName: 'Ada',
                id: 'agent-2',
                isActive: true,
                lastName: 'Agent'
            };

            beforeEach(() => {
                accountRepository.find.mockResolvedValue([requesterAccount, assigneeAccount]);
            });

            it('loads the people to email with the fields the ticket views leave out, then tells the requester about a staff reply', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ assignedAccount: otherAgent }));

                await service.addMessage('ticket-1', { body: 'Any update?' }, undefined, agent);

                expect(accountRepository.find).toHaveBeenCalledWith({
                    select: { email: true, firstName: true, id: true, isActive: true, lastName: true, role: true },
                    where: { id: In(['cust-1', 'agent-2']) }
                });
                expect(notifications.replied).toHaveBeenCalledWith(
                    {
                        assignedAccount: assigneeAccount,
                        id: 'ticket-1',
                        number: 1042,
                        requester: requesterAccount,
                        subject: 'Leak in unit 4B'
                    },
                    agent,
                    false
                );
            });

            it('passes a customer reply on with the assignee', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ assignedAccount: otherAgent }));

                await service.addMessage('ticket-1', { body: 'Still broken.' }, undefined, customer);

                expect(notifications.replied).toHaveBeenCalledWith(
                    expect.objectContaining({ assignedAccount: assigneeAccount }),
                    customer,
                    false
                );
            });

            it('leaves the assignee out when the customer reply reopened the ticket and cleared the assignment', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(
                    buildTicket({
                        assignedAccount: Object.assign(new Account(), {
                            id: 'agent-2',
                            role: AccountRole.OrganizationMember
                        }),
                        status: TicketStatus.Closed
                    })
                );

                await service.addMessage('ticket-1', { body: 'It broke again.' }, undefined, customer);

                expect(accountRepository.find).toHaveBeenCalledWith(
                    expect.objectContaining({ where: { id: In(['cust-1']) } })
                );
                expect(notifications.replied).toHaveBeenCalledWith(
                    expect.objectContaining({ assignedAccount: null }),
                    customer,
                    false
                );
            });

            it('looks nobody up and emails nobody for an internal note', async () => {
                await service.addMessage('ticket-1', { body: 'Vendor quote.', isInternal: 'true' }, undefined, agent);

                expect(accountRepository.find).not.toHaveBeenCalled();
                expect(notifications.replied).not.toHaveBeenCalled();
            });

            it('sends no email when the reply cannot be saved', async () => {
                manager.save.mockRejectedValue(new Error('database down'));

                await expect(service.addMessage('ticket-1', { body: 'Hello' }, undefined, agent)).rejects.toThrow(
                    'database down'
                );
                expect(notifications.replied).not.toHaveBeenCalled();
            });

            it('leaves the requester out once they have been removed from the organization', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ assignedAccount: otherAgent }));
                membershipRepository.findOne.mockResolvedValue(null);

                await service.addMessage('ticket-1', { body: 'Any update?' }, undefined, agent);

                expect(notifications.replied).toHaveBeenCalledWith(
                    expect.objectContaining({ requester: null }),
                    agent,
                    false
                );
            });

            it('sends no email when the requester can no longer be found', async () => {
                accountRepository.find.mockResolvedValue([]);

                await service.addMessage('ticket-1', { body: 'Any update?' }, undefined, agent);

                expect(notifications.replied).not.toHaveBeenCalled();
            });
        });

        it("refuses a customer's reply in a deactivated organization, and lets staff reply (403)", async () => {
            organizationRepository.exists.mockResolvedValue(false);

            await expect(service.addMessage('ticket-1', { body: 'Hello?' }, undefined, customer)).rejects.toThrow(
                new ForbiddenException(deactivatedOrganizationMessage)
            );
            expect(manager.save).not.toHaveBeenCalled();
            await expect(service.addMessage('ticket-1', { body: 'Noted.' }, undefined, agent)).resolves.toBeDefined();
        });

        it('refuses an internal note from a customer (403)', async () => {
            await expect(
                service.addMessage('ticket-1', { body: 'Secret', isInternal: 'true' }, undefined, customer)
            ).rejects.toThrow(ForbiddenException);
            expect(ticketRepository.findOne).not.toHaveBeenCalled();
        });

        it.each([
            ['a customer', customer, 'This ticket is locked. Please open a new ticket.'],
            ['staff', agent, 'This ticket is locked. Set it back to closed before replying, then lock it again.']
        ])('refuses a reply from %s on a locked ticket (409)', async (_name, author, message) => {
            ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Locked }));

            await expect(service.addMessage('ticket-1', { body: 'Hello?' }, undefined, author)).rejects.toThrow(
                new ConflictException(message)
            );
            expect(assetsService.upload).not.toHaveBeenCalled();
        });

        it('deletes the stored attachments again when the reply cannot be saved', async () => {
            manager.save.mockRejectedValue(new Error('database down'));

            await expect(
                service.addMessage('ticket-1', { body: 'See attached.' }, [file('a.txt')], customer)
            ).rejects.toThrow('database down');
            expect(assetsService.delete).toHaveBeenCalledWith({ id: 'asset-a.txt' });
        });
    });

    describe('update', () => {
        it("refuses a customer's change in a deactivated organization (403)", async () => {
            organizationRepository.exists.mockResolvedValue(false);

            await expect(service.update('ticket-1', { status: TicketStatus.Closed }, customer)).rejects.toThrow(
                new ForbiddenException(deactivatedOrganizationMessage)
            );
            expect(manager.save).not.toHaveBeenCalled();
        });

        it('lets a customer change the priority, and drops the staff-only fields they send', async () => {
            await service.update(
                'ticket-1',
                {
                    assignedAccountID: 'agent-1',
                    priority: TicketPriority.High,
                    teamID: 'team-1',
                    ticketTagIDList: ['ticket-tag-1'],
                    type: TicketType.Bug
                },
                customer
            );

            expect(manager.update).toHaveBeenCalledWith(Ticket, 'ticket-1', { priority: TicketPriority.High });
            expect(teamRepository.findOne).not.toHaveBeenCalled();
            expect(ticketTagRepository.find).not.toHaveBeenCalled();
        });

        it.each([
            ['close an open ticket', TicketStatus.Open, TicketStatus.Closed],
            ['reopen a resolved ticket', TicketStatus.Resolved, TicketStatus.Open],
            ['reopen a closed ticket', TicketStatus.Closed, TicketStatus.Open]
        ])('lets a customer %s', async (_name, from, to) => {
            ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: from }));

            await service.update('ticket-1', { status: to }, customer);

            expect(manager.update).toHaveBeenCalledWith(Ticket, 'ticket-1', expect.objectContaining({ status: to }));
        });

        it.each([TicketStatus.Testing, TicketStatus.Blocked, TicketStatus.Locked])(
            'refuses a customer moving a ticket to %s (403)',
            async (status) => {
                await expect(service.update('ticket-1', { status }, customer)).rejects.toThrow(ForbiddenException);
            }
        );

        it('refuses any customer change to a locked ticket (409)', async () => {
            ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Locked }));

            await expect(service.update('ticket-1', { priority: TicketPriority.High }, customer)).rejects.toThrow(
                ConflictException
            );
        });

        it('lets staff unlock a ticket by setting it back to closed', async () => {
            ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Locked }));

            await service.update('ticket-1', { status: TicketStatus.Closed }, agent);

            expect(manager.update).toHaveBeenCalledWith(
                Ticket,
                'ticket-1',
                expect.objectContaining({ status: TicketStatus.Closed })
            );
        });

        describe('emails', () => {
            const requesterAccount = {
                email: 'cust@example.com',
                firstName: 'Cora',
                id: 'cust-1',
                isActive: true,
                lastName: 'Customer'
            };
            const assigneeAccount = {
                email: 'agent@example.com',
                firstName: 'Ada',
                id: 'agent-2',
                isActive: true,
                lastName: 'Agent'
            };

            beforeEach(() => {
                accountRepository.find.mockResolvedValue([requesterAccount, assigneeAccount]);
            });

            it('alerts the new assignee, passing the ticket with them on it', async () => {
                accountRepository.findOne.mockResolvedValue(otherAgent);

                await service.update('ticket-1', { assignedAccountID: 'agent-2' }, agent);

                expect(accountRepository.find).toHaveBeenCalledWith({
                    select: { email: true, firstName: true, id: true, isActive: true, lastName: true, role: true },
                    where: { id: In(['cust-1', 'agent-2']) }
                });
                expect(notifications.assigned).toHaveBeenCalledWith(
                    {
                        assignedAccount: assigneeAccount,
                        id: 'ticket-1',
                        number: 1042,
                        requester: requesterAccount,
                        subject: 'Leak in unit 4B'
                    },
                    agent
                );
                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });

            it('passes the assignment on even when staff assign it to themselves, for the service to skip', async () => {
                accountRepository.findOne.mockResolvedValue(agent);

                await service.update('ticket-1', { assignedAccountID: 'agent-1' }, agent);

                expect(notifications.assigned).toHaveBeenCalledWith(expect.anything(), agent);
            });

            it.each([TicketStatus.Closed, TicketStatus.Resolved])(
                'tells the requester when staff move the ticket to %s',
                async (status) => {
                    await service.update('ticket-1', { status }, agent);

                    expect(notifications.statusChanged).toHaveBeenCalledWith(
                        expect.objectContaining({ id: 'ticket-1', requester: requesterAccount }),
                        status,
                        agent
                    );
                    expect(notifications.assigned).not.toHaveBeenCalled();
                }
            );

            it('passes a customer closing their own ticket on, for the service to skip', async () => {
                await service.update('ticket-1', { status: TicketStatus.Closed }, customer);

                expect(notifications.statusChanged).toHaveBeenCalledWith(
                    expect.anything(),
                    TicketStatus.Closed,
                    customer
                );
            });

            it.each([TicketStatus.Blocked, TicketStatus.Open, TicketStatus.Pending, TicketStatus.Testing])(
                'looks nobody up and emails nobody when staff move the ticket to %s',
                async (status) => {
                    ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Resolved }));

                    await service.update('ticket-1', { status }, agent);

                    expect(accountRepository.find).not.toHaveBeenCalled();
                    expect(notifications.statusChanged).not.toHaveBeenCalled();
                }
            );

            it('says nothing when the ticket already has that status', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Closed }));

                await service.update('ticket-1', { status: TicketStatus.Closed }, agent);

                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });

            it('says nothing when staff unlock a locked ticket', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ status: TicketStatus.Locked }));

                await service.update('ticket-1', { status: TicketStatus.Closed }, agent);

                expect(accountRepository.find).not.toHaveBeenCalled();
                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });

            it('says nothing when the ticket is unassigned, or the assignee is unchanged', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ assignedAccount: otherAgent }));
                accountRepository.findOne.mockResolvedValue(otherAgent);

                await service.update('ticket-1', { assignedAccountID: 'agent-2' }, agent);
                await service.update('ticket-1', { assignedAccountID: '' }, agent);

                expect(notifications.assigned).not.toHaveBeenCalled();
            });

            it('does not alert an assignee that reopening the ticket cleared', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(
                    buildTicket({
                        assignedAccount: Object.assign(new Account(), {
                            id: 'agent-2',
                            role: AccountRole.OrganizationMember
                        }),
                        status: TicketStatus.Closed
                    })
                );

                await service.update('ticket-1', { status: TicketStatus.Open }, agent);

                expect(notifications.assigned).not.toHaveBeenCalled();
            });

            it('says nothing about a change that sends no email, and looks nobody up', async () => {
                await service.update('ticket-1', { priority: TicketPriority.High }, agent);

                expect(accountRepository.find).not.toHaveBeenCalled();
                expect(notifications.assigned).not.toHaveBeenCalled();
                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });

            it('sends no email when the change cannot be saved', async () => {
                manager.update.mockRejectedValue(new Error('database down'));

                await expect(service.update('ticket-1', { status: TicketStatus.Closed }, agent)).rejects.toThrow(
                    'database down'
                );
                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });

            it('sends no email when the requester can no longer be found', async () => {
                accountRepository.find.mockResolvedValue([]);

                await service.update('ticket-1', { status: TicketStatus.Closed }, agent);

                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });
        });

        it("refuses staff assigning an agent outside the ticket's team (400)", async () => {
            ticketRepository.findOne.mockResolvedValueOnce(buildTicket({ assignedTeam: buildings }));
            accountRepository.findOne.mockResolvedValue(otherAgent);
            teamRepository.exists.mockResolvedValue(false);

            await expect(service.update('ticket-1', { assignedAccountID: 'agent-2' }, agent)).rejects.toThrow(
                BadRequestException
            );
            expect(ticketRepository.manager.transaction).not.toHaveBeenCalled();
        });

        it('refuses assigning a ticket to an account that is not platform staff (400)', async () => {
            accountRepository.findOne.mockResolvedValue(otherCustomer);

            await expect(service.update('ticket-1', { assignedAccountID: 'cust-2' }, agent)).rejects.toThrow(
                new BadRequestException('Tickets can only be assigned to platform admins and agents.')
            );
        });

        it('replaces the ticket tags with the given set, adding and removing the difference', async () => {
            ticketTagRelation.loadMany.mockResolvedValueOnce([
                { id: 'ticket-tag-1', slug: 'needs-parts' },
                { id: 'ticket-tag-2', slug: 'billing' }
            ]);
            ticketTagRepository.find.mockResolvedValue([
                { id: 'ticket-tag-2', slug: 'billing' },
                { id: 'ticket-tag-3', slug: 'vip' }
            ]);

            await service.update('ticket-1', { ticketTagIDList: ['ticket-tag-2', 'ticket-tag-3'] }, agent);

            expect(ticketTagRelation.addAndRemove).toHaveBeenCalledWith(['ticket-tag-3'], ['ticket-tag-1']);
        });

        it('returns 404 when a ticket tag does not exist', async () => {
            ticketTagRepository.find.mockResolvedValue([{ id: 'ticket-tag-2', slug: 'billing' }]);

            await expect(
                service.update('ticket-1', { ticketTagIDList: ['ticket-tag-2', 'ticket-tag-9'] }, agent)
            ).rejects.toThrow(new NotFoundException('Ticket tag not found.'));
        });

        describe('reopening a closed ticket whose assignment is no longer valid', () => {
            it('clears a retired team and its agent, logging the archive', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(
                    buildTicket({
                        assignedAccount: otherAgent,
                        assignedTeam: { ...buildings, isActive: false },
                        status: TicketStatus.Closed
                    })
                );

                await service.update('ticket-1', { status: TicketStatus.Open }, agent);

                expect(manager.update).toHaveBeenCalledWith(
                    Ticket,
                    'ticket-1',
                    expect.objectContaining({ assignedAccount: null, assignedTeam: null })
                );
                expect(insertedEventTypes()).toEqual([
                    TicketEventType.StatusChanged,
                    TicketEventType.TeamArchived,
                    TicketEventType.AccountChanged
                ]);
            });

            it('clears only the agent when they have left the team', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(
                    buildTicket({
                        assignedAccount: otherAgent,
                        assignedTeam: buildings,
                        status: TicketStatus.Closed
                    })
                );
                teamRepository.exists.mockResolvedValue(false);

                await service.update('ticket-1', { status: TicketStatus.Open }, agent);

                expect(insertedEventTypes()).toEqual([TicketEventType.StatusChanged, TicketEventType.AccountChanged]);
            });

            it('keeps an assignment that is still valid', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(
                    buildTicket({
                        assignedAccount: otherAgent,
                        assignedTeam: buildings,
                        status: TicketStatus.Closed
                    })
                );

                await service.update('ticket-1', { status: TicketStatus.Open }, agent);

                expect(insertedEventTypes()).toEqual([TicketEventType.StatusChanged]);
            });

            it('does not check the assignment when moving between active statuses', async () => {
                ticketRepository.findOne.mockResolvedValueOnce(
                    buildTicket({ assignedAccount: otherAgent, assignedTeam: buildings })
                );

                await service.update('ticket-1', { status: TicketStatus.Testing }, agent);

                expect(teamRepository.exists).not.toHaveBeenCalled();
            });
        });
    });

    describe('applyTimers', () => {
        it('does nothing when another instance holds the lock', async () => {
            manager.query.mockResolvedValue([{ locked: false }]);

            await expect(service.applyTimers()).resolves.toBeNull();
            expect(manager.find).not.toHaveBeenCalled();
        });

        it('takes the lock without waiting for it', async () => {
            await service.applyTimers();

            expect(manager.query).toHaveBeenCalledWith('SELECT pg_try_advisory_xact_lock($1) AS locked', [
                expect.any(Number)
            ]);
        });

        it('moves each overdue ticket on, as a system change', async () => {
            manager.find
                .mockResolvedValueOnce([{ id: 'ticket-1' }])
                .mockResolvedValueOnce([])
                .mockResolvedValueOnce([{ id: 'ticket-3' }]);

            await expect(service.applyTimers()).resolves.toEqual([
                'resolved → closed: 1',
                'pending → closed: 0',
                'closed → locked: 1'
            ]);

            expect(manager.update).toHaveBeenCalledWith(
                Ticket,
                { id: In(['ticket-1']) },
                { status: TicketStatus.Closed, statusChangedOn: expect.any(Date) }
            );
            expect(manager.update).toHaveBeenCalledWith(
                Ticket,
                { id: In(['ticket-3']) },
                { status: TicketStatus.Locked, statusChangedOn: expect.any(Date) }
            );
            expect(manager.insert).toHaveBeenCalledWith(TicketEvent, [
                {
                    actor: null,
                    fromValue: TicketStatus.Resolved,
                    ticket: { id: 'ticket-1' },
                    toValue: TicketStatus.Closed,
                    type: TicketEventType.StatusChanged
                }
            ]);
        });

        describe('emails', () => {
            const requesterAccount = {
                email: 'cust@example.com',
                firstName: 'Cora',
                id: 'cust-1',
                isActive: true,
                lastName: 'Customer'
            };

            const organization = { id: 'org-1' };

            it('says nothing to a requester who has since left the organization', async () => {
                manager.find.mockResolvedValueOnce([{ id: 'ticket-1' }]).mockResolvedValue([]);
                ticketRepository.find.mockResolvedValue([
                    { id: 'ticket-1', number: 1, organization, requester: requesterAccount, subject: 'One' }
                ]);
                membershipRepository.findOne.mockResolvedValue(null);

                await service.applyTimers();

                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });

            it('tells the requester of each ticket the sweep closed, as a system change', async () => {
                manager.find
                    .mockResolvedValueOnce([{ id: 'ticket-1' }])
                    .mockResolvedValueOnce([{ id: 'ticket-2' }])
                    .mockResolvedValueOnce([{ id: 'ticket-3' }]);
                ticketRepository.find.mockResolvedValue([
                    { id: 'ticket-1', number: 1, organization, requester: requesterAccount, subject: 'One' },
                    { id: 'ticket-2', number: 2, organization, requester: requesterAccount, subject: 'Two' }
                ]);

                await service.applyTimers();

                expect(ticketRepository.find).toHaveBeenCalledWith({
                    relations: { organization: true, requester: true },
                    select: {
                        id: true,
                        number: true,
                        organization: { id: true },
                        requester: {
                            email: true,
                            firstName: true,
                            id: true,
                            isActive: true,
                            lastName: true,
                            role: true
                        },
                        subject: true
                    },
                    where: { id: In(['ticket-1', 'ticket-2']) }
                });
                expect(notifications.statusChanged).toHaveBeenCalledTimes(2);
                expect(notifications.statusChanged).toHaveBeenCalledWith(
                    { assignedAccount: null, id: 'ticket-1', number: 1, requester: requesterAccount, subject: 'One' },
                    TicketStatus.Closed,
                    null
                );
                expect(notifications.statusChanged).toHaveBeenCalledWith(
                    expect.objectContaining({ id: 'ticket-2' }),
                    TicketStatus.Closed,
                    null
                );
            });

            it('says nothing about tickets the sweep locked, and looks nobody up when it closed none', async () => {
                manager.find
                    .mockResolvedValueOnce([])
                    .mockResolvedValueOnce([])
                    .mockResolvedValueOnce([{ id: 'ticket-3' }]);

                await service.applyTimers();

                expect(ticketRepository.find).not.toHaveBeenCalled();
                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });

            it('sends nothing when another instance holds the lock', async () => {
                manager.query.mockResolvedValue([{ locked: false }]);

                await service.applyTimers();

                expect(ticketRepository.find).not.toHaveBeenCalled();
                expect(notifications.statusChanged).not.toHaveBeenCalled();
            });
        });

        it('only picks tickets that have sat in each status past its limit', async () => {
            const now = new Date('2026-12-01T12:00:00.000Z').getTime();
            const daysAgo = (days: number) => new Date(now - days * 24 * 60 * 60 * 1000);
            jest.useFakeTimers({ now });

            await service.applyTimers();

            jest.useRealTimers();
            expect(manager.find.mock.calls.map(([, options]) => options)).toEqual([
                {
                    select: { id: true },
                    where: { status: TicketStatus.Resolved, statusChangedOn: LessThan(daysAgo(7)) }
                },
                {
                    select: { id: true },
                    where: { status: TicketStatus.Pending, statusChangedOn: LessThan(daysAgo(7)) }
                },
                {
                    select: { id: true },
                    where: { status: TicketStatus.Closed, statusChangedOn: LessThan(daysAgo(30)) }
                }
            ]);
        });
    });
});
