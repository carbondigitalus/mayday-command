// NPM Modules
import { getQueueToken } from '@nestjs/bullmq';
import { INestApplication } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MailerModule, MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import { sign } from 'jsonwebtoken';
import request from 'supertest';
import { FindOperator } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';
import VerificationProvider from '@mayday-command/utils/enums/VerificationProvider.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

// Custom Modules
import configureApp from 'src/app.setup';
import AssetsService from 'src/assets/assets.service';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import Team from 'src/database/team.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import TicketMessage from 'src/database/ticket-message.entity';
import TicketTag from 'src/database/ticket-tag.entity';
import Ticket from 'src/database/ticket.entity';
import { getEmailConnectionOptions } from 'src/email/email.connection';
import EmailService from 'src/email/email.service';
import LoggerService from 'src/logger/logger.service';
import { emailQueueName } from 'src/message-queue/mq.options';
import TicketController from 'src/ticket/ticket.controller';
import TicketNotificationService from 'src/ticket/ticket-notification.service';
import TicketService from 'src/ticket/ticket.service';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';
import { encryptToken } from 'src/utils/helpers/tokenCipher';
import EmailJobPayloads from 'src/utils/interfaces/EmailJobPayloads.interface';
import AccessTokenStrategy from 'src/utils/strategy/AccessTokenStrategy.strategy';

process.env.COOKIE_NAME = 'mayday-command-session';
process.env.EMAIL_FROM = 'Mayday Command';
process.env.JWT_ENCRYPTION_KEY = 'e2e-encryption-key';
process.env.JWT_TOKEN_ACCESS_SECRET = 'e2e-access-secret';
process.env.PORTAL_URL = 'https://portal.example.com';

/** Someone the fake database knows. */
interface Person {
    email: string;
    firstName: string;
    id: string;
    isActive: boolean;
    lastName: string;
    role: AccountRole;
    verifications: { email: { provider: VerificationProvider; status: VerificationStatus } };
}

/** The one ticket the fake database holds. */
interface FakeTicket {
    assignedAccount: Person | null;
    assignedTeam: null;
    createdBy: Person;
    id: string;
    number: number;
    organization: { id: string; name: string };
    priority: TicketPriority;
    requester: Person;
    status: TicketStatus;
    subject: string;
    type: TicketType;
}

/** What the ticket table is asked to change. */
interface TicketValues {
    assignedAccount?: { id: string } | null;
    priority?: TicketPriority;
    status?: TicketStatus;
}

const organizationID = '0f1e2d3c-4b5a-4968-8776-655443322110';
const ticketID = '5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f7a8b';

const verified = { email: { provider: VerificationProvider.OTP, status: VerificationStatus.Verified } };

const person = (id: string, firstName: string, lastName: string, role: AccountRole): Person => ({
    email: `${firstName.toLowerCase()}@example.com`,
    firstName,
    id,
    isActive: true,
    lastName,
    role,
    verifications: verified
});

const customer = person('a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 'Cora', 'Customer', AccountRole.OrganizationMember);
const agent = person('b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e', 'Ada', 'Agent', AccountRole.PlatformAgent);
const otherAgent = person('c3d4e5f6-a7b8-4c9d-8e0f-1a2b3c4d5e6f', 'Grace', 'Hopper', AccountRole.PlatformAgent);

/** The session cookie the real login would set. */
const sessionCookie = (who: Person) =>
    `${process.env.COOKIE_NAME}=${encryptToken(sign({ sub: who.id, tokenType: 'access-token' }, process.env.JWT_TOKEN_ACCESS_SECRET))}`;

/** The IDs an account lookup asks for: one, or several with `In(...)`. */
const requestedIDs = (id: string | FindOperator<string>) => (id instanceof FindOperator ? id.value : [id]);

describe('Ticket emails (e2e)', () => {
    let app: INestApplication;
    let emailService: EmailService;
    let ticketService: TicketService;
    let sendMail: jest.SpyInstance;
    /** The email queue. Nothing is sent until a test hands its jobs to the email service. */
    let queue: { add: jest.Mock<Promise<void>, [EmailJob, EmailJobPayloads[EmailJob]]> };
    let people: Person[];
    let ticket: FakeTicket | null;
    /** The tickets the timer sweep finds overdue, by the status they are in. */
    let overdue: Partial<Record<TicketStatus, string[]>>;

    /** Opens the ticket in the fake database, requested by `customer`, with `overrides` applied. */
    const seedTicket = (overrides: Partial<FakeTicket> = {}) => {
        ticket = {
            assignedAccount: null,
            assignedTeam: null,
            createdBy: customer,
            id: ticketID,
            number: 1042,
            organization: { id: organizationID, name: 'Acme' },
            priority: TicketPriority.Normal,
            requester: customer,
            status: TicketStatus.Open,
            subject: 'Leak in unit 4B',
            type: TicketType.General,
            ...overrides
        };
    };

    /** Applies a ticket update to the fake ticket. */
    const applyValues = (values: TicketValues) => {
        if (!ticket) {
            return;
        }

        if (values.status) {
            ticket.status = values.status;
        }

        if (values.priority) {
            ticket.priority = values.priority;
        }

        if (values.assignedAccount !== undefined) {
            ticket.assignedAccount = people.find((candidate) => candidate.id === values.assignedAccount?.id) ?? null;
        }
    };

    /** Hands every queued job to the email service, which renders the real template, and gives back the messages that
     * would have gone out. */
    const deliver = async () => {
        const messages: { html: string; subject: string; to: { address: string; name: string }[] }[] = [];

        for (const [name, payload] of queue.add.mock.calls) {
            await emailService.send(name, payload);

            const info = await sendMail.mock.results[sendMail.mock.results.length - 1].value;

            messages.push(JSON.parse(info.message));
        }

        return messages;
    };

    beforeAll(async () => {
        /** What loading a ticket's ticket tags asks for: a relation builder that finds none. */
        const ticketTagQueryBuilder = {
            relation: jest
                .fn()
                .mockReturnValue({ of: jest.fn().mockReturnValue({ loadMany: jest.fn().mockResolvedValue([]) }) })
        };

        const manager = {
            create: jest.fn((_entity: unknown, data: object) => data),
            createQueryBuilder: jest.fn().mockReturnValue(ticketTagQueryBuilder),
            find: jest.fn((_entity: unknown, options: { where: { status: TicketStatus } }) =>
                Promise.resolve((overdue[options.where.status] ?? []).map((id) => ({ id })))
            ),
            insert: jest.fn(),
            query: jest.fn().mockResolvedValue([{ locked: true }]),
            save: jest.fn((data: Partial<FakeTicket>) => {
                if (data.subject) {
                    seedTicket({
                        assignedAccount: people.find((candidate) => candidate.id === data.assignedAccount?.id) ?? null,
                        createdBy: people.find((candidate) => candidate.id === data.createdBy?.id) ?? customer,
                        requester: people.find((candidate) => candidate.id === data.requester?.id) ?? customer,
                        subject: data.subject
                    });
                }

                return Promise.resolve({ id: ticketID });
            }),
            update: jest.fn((_entity: unknown, _criteria: unknown, values: TicketValues) => {
                applyValues(values);

                return Promise.resolve();
            })
        };

        const moduleRef = await Test.createTestingModule({
            controllers: [TicketController],
            imports: [
                MailerModule.forRoot({
                    ...getEmailConnectionOptions(new ConfigService({ EMAIL_FROM: 'Mayday Command' })),
                    transport: { jsonTransport: true }
                })
            ],
            providers: [
                AccessTokenStrategy,
                EmailService,
                RolesGuard,
                TicketNotificationService,
                TicketService,
                { provide: AssetsService, useValue: { delete: jest.fn(), upload: jest.fn() } },
                {
                    provide: LoggerService,
                    useValue: { debug: jest.fn(), error: jest.fn(), log: jest.fn(), warn: jest.fn() }
                },
                { provide: getQueueToken(emailQueueName), useValue: { add: jest.fn() } },
                {
                    provide: getRepositoryToken(Account),
                    useValue: {
                        find: ({ where }: { where: { id: string | FindOperator<string> } }) =>
                            Promise.resolve(
                                people.filter((candidate) => requestedIDs(where.id).includes(candidate.id))
                            ),
                        findOne: ({ where }: { where: { id: string } }) =>
                            Promise.resolve(people.find((candidate) => candidate.id === where.id) ?? null)
                    }
                },
                {
                    provide: getRepositoryToken(Membership),
                    useValue: {
                        exists: jest.fn().mockResolvedValue(true),
                        find: jest.fn().mockResolvedValue([]),
                        findOne: jest.fn().mockResolvedValue({ role: AccountRole.OrganizationMember })
                    }
                },
                {
                    provide: getRepositoryToken(Team),
                    useValue: { exists: jest.fn().mockResolvedValue(true), find: jest.fn(), findOne: jest.fn() }
                },
                {
                    provide: getRepositoryToken(Organization),
                    useValue: {
                        exists: jest.fn().mockResolvedValue(true),
                        find: jest.fn().mockResolvedValue([{ id: organizationID }]),
                        findOne: jest.fn().mockResolvedValue({ id: organizationID })
                    }
                },
                { provide: getRepositoryToken(TicketTag), useValue: { find: jest.fn().mockResolvedValue([]) } },
                {
                    provide: getRepositoryToken(Ticket),
                    useValue: {
                        createQueryBuilder: jest.fn().mockReturnValue(ticketTagQueryBuilder),
                        find: () => Promise.resolve(ticket ? [{ ...ticket }] : []),
                        findOne: () => Promise.resolve(ticket && { ...ticket }),
                        manager: { transaction: (work: (entityManager: typeof manager) => unknown) => work(manager) }
                    }
                },
                { provide: getRepositoryToken(TicketEvent), useValue: { find: jest.fn().mockResolvedValue([]) } },
                { provide: getRepositoryToken(TicketMessage), useValue: { find: jest.fn().mockResolvedValue([]) } }
            ]
        }).compile();

        app = moduleRef.createNestApplication<NestExpressApplication>();
        configureApp(app as NestExpressApplication);
        await app.init();

        emailService = moduleRef.get(EmailService);
        ticketService = moduleRef.get(TicketService);
        queue = moduleRef.get(getQueueToken(emailQueueName));
        sendMail = jest.spyOn(moduleRef.get(MailerService), 'sendMail');
    });

    afterAll(async () => {
        await app.close();
    });

    beforeEach(() => {
        jest.clearAllMocks();
        people = [customer, agent, otherAgent].map((who) => ({ ...who }));
        overdue = {};
        seedTicket();
    });

    const link = `${process.env.PORTAL_URL}/ticket/${ticketID}`;
    const reply = 'My secret reply text';

    const openTicket = (who: Person) =>
        request(app.getHttpServer())
            .post('/ticket')
            .set('Cookie', sessionCookie(who))
            .field('subject', 'Leak in unit 4B')
            .field('body', 'Water is coming through the ceiling.')
            .field('organizationID', organizationID);

    const sendReply = (who: Person, fields: Record<string, string> = {}) => {
        const message = request(app.getHttpServer())
            .post(`/ticket/message/${ticketID}`)
            .set('Cookie', sessionCookie(who))
            .field('body', reply);

        for (const [name, value] of Object.entries(fields)) {
            message.field(name, value);
        }

        return message;
    };

    const update = (who: Person, body: object) =>
        request(app.getHttpServer()).patch(`/ticket/${ticketID}`).set('Cookie', sessionCookie(who)).send(body);

    describe('creating a ticket', () => {
        it('sends the customer a receipt, and nobody else, when it has no assignee', async () => {
            await openTicket(customer).expect(201);

            expect(queue.add).toHaveBeenCalledTimes(1);
            expect(await deliver()).toEqual([
                expect.objectContaining({
                    html: expect.stringContaining(link),
                    subject: '[#1042] We received your request: Leak in unit 4B',
                    to: [{ address: 'cora@example.com', name: 'Cora Customer' }]
                })
            ]);
        });

        it('names the staff member in the receipt, and alerts the assignee, when staff open it assigned', async () => {
            await openTicket(agent)
                .field('assignedAccountID', otherAgent.id)
                .field('requesterID', customer.id)
                .expect(201);

            const messages = await deliver();

            expect(messages.map(({ subject, to }) => [subject, to[0].address])).toEqual([
                ['[#1042] We received your request: Leak in unit 4B', 'cora@example.com'],
                ['[#1042] New ticket assigned to you: Leak in unit 4B', 'grace@example.com']
            ]);
            expect(messages[0].html).toContain('Ada Agent opened a ticket for you');
            expect(messages[1].html).toContain('Ada Agent opened a ticket and assigned it to you');
        });
    });

    describe('replying', () => {
        it('tells the customer about a staff reply, with a link and none of the reply text', async () => {
            seedTicket({ assignedAccount: agent });

            await sendReply(agent).expect(201);

            const messages = await deliver();

            expect(messages).toHaveLength(1);
            expect(messages[0].subject).toBe('[#1042] New reply: Leak in unit 4B');
            expect(messages[0].to).toEqual([{ address: 'cora@example.com', name: 'Cora Customer' }]);
            expect(messages[0].html).toContain('Ada Agent replied to your ticket');
            expect(messages[0].html).toContain(link);
            expect(messages[0].html).not.toContain(reply);
        });

        it('alerts the assignee about a customer reply, with none of the reply text', async () => {
            seedTicket({ assignedAccount: otherAgent });

            await sendReply(customer).expect(201);

            const messages = await deliver();

            expect(messages).toHaveLength(1);
            expect(messages[0].subject).toBe('[#1042] New customer reply: Leak in unit 4B');
            expect(messages[0].to).toEqual([{ address: 'grace@example.com', name: 'Grace Hopper' }]);
            expect(messages[0].html).toContain(link);
            expect(messages[0].html).not.toContain(reply);
        });

        it('says nothing about a customer reply on an unassigned ticket', async () => {
            await sendReply(customer).expect(201);

            expect(queue.add).not.toHaveBeenCalled();
        });

        it('queues nothing for an internal note, whoever the ticket belongs to', async () => {
            seedTicket({ assignedAccount: otherAgent });

            await sendReply(agent, { isInternal: 'true' }).expect(201);

            expect(queue.add).not.toHaveBeenCalled();
        });

        it('sends nothing to a customer whose account is deactivated', async () => {
            people[0].isActive = false;

            await sendReply(agent).expect(201);

            expect(queue.add).not.toHaveBeenCalled();
        });
    });

    describe('updating a ticket', () => {
        it('alerts the new assignee', async () => {
            await update(agent, { assignedAccountID: otherAgent.id }).expect(200);

            const messages = await deliver();

            expect(messages).toHaveLength(1);
            expect(messages[0].subject).toBe('[#1042] Assigned to you: Leak in unit 4B');
            expect(messages[0].to).toEqual([{ address: 'grace@example.com', name: 'Grace Hopper' }]);
            expect(messages[0].html).toContain('Ada Agent assigned a ticket to you');
        });

        it('sends nothing when staff assign the ticket to themselves', async () => {
            await update(agent, { assignedAccountID: agent.id }).expect(200);

            expect(queue.add).not.toHaveBeenCalled();
        });

        it('tells the customer when staff resolve the ticket, and when they close it', async () => {
            await update(agent, { status: TicketStatus.Resolved }).expect(200);
            await update(agent, { status: TicketStatus.Closed }).expect(200);

            const messages = await deliver();

            expect(messages.map(({ subject }) => subject)).toEqual([
                '[#1042] Resolved: Leak in unit 4B',
                '[#1042] Closed: Leak in unit 4B'
            ]);
            expect(messages[0].html).toContain('Your ticket was marked resolved.');
            expect(messages[1].html).toContain('Your ticket was closed.');
            expect(messages[1].html).toContain(link);
        });

        it('sends nothing when the customer closes their own ticket', async () => {
            await update(customer, { status: TicketStatus.Closed }).expect(200);

            expect(queue.add).not.toHaveBeenCalled();
        });

        it.each([{ priority: TicketPriority.Urgent }, { status: TicketStatus.Pending }, { type: TicketType.Bug }])(
            'sends nothing for %j',
            async (change) => {
                await update(agent, change).expect(200);

                expect(queue.add).not.toHaveBeenCalled();
            }
        );
    });

    describe('the timer sweep', () => {
        it('tells the customer a ticket closed on its own', async () => {
            seedTicket({ status: TicketStatus.Pending });
            overdue = { [TicketStatus.Pending]: [ticketID] };

            await ticketService.applyTimers();

            const messages = await deliver();

            expect(messages).toHaveLength(1);
            expect(messages[0].subject).toBe('[#1042] Closed: Leak in unit 4B');
            expect(messages[0].to).toEqual([{ address: 'cora@example.com', name: 'Cora Customer' }]);
            expect(messages[0].html).toContain('closed automatically');
        });

        it('says nothing when the sweep closed no tickets', async () => {
            await ticketService.applyTimers();

            expect(queue.add).not.toHaveBeenCalled();
        });
    });
});
