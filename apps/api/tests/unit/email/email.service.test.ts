// NPM Modules
import { getQueueToken } from '@nestjs/bullmq';
import { MailerService } from '@nestjs-modules/mailer';
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import EmailService from 'src/email/email.service';
import LoggerService from 'src/logger/logger.service';
import { emailQueueName } from 'src/message-queue/mq.options';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import TicketAlertReason from 'src/utils/enums/TicketAlertReason.enum';

process.env.EMAIL_FROM = 'Mayday Command';
process.env.PORTAL_URL = 'https://portal.example.com/';

describe('EmailService', () => {
    let service: EmailService;
    let emailQueue: { add: jest.Mock };
    let mailerService: { sendMail: jest.Mock };
    let logger: { debug: jest.Mock; error: jest.Mock };

    const jane = { address: 'jane@example.com', name: 'Jane Doe' };

    beforeEach(async () => {
        jest.useFakeTimers({ now: new Date('2026-12-01T12:00:00.000Z') });

        emailQueue = { add: jest.fn() };
        mailerService = { sendMail: jest.fn().mockResolvedValue(undefined) };
        logger = { debug: jest.fn(), error: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EmailService,
                { provide: getQueueToken(emailQueueName), useValue: emailQueue },
                { provide: MailerService, useValue: mailerService },
                { provide: LoggerService, useValue: logger }
            ]
        }).compile();

        service = module.get(EmailService);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('queue', () => {
        it('adds the job to the email queue under its name, with its payload', async () => {
            await service.queue(EmailJob.Welcome, { firstName: 'Jane', recipient: jane });

            expect(emailQueue.add).toHaveBeenCalledWith('welcome', { firstName: 'Jane', recipient: jane });
        });
    });

    describe('recipient', () => {
        it('addresses an account by its email and full name', () => {
            const account = Object.assign(new Account(), {
                email: 'jane@example.com',
                firstName: 'Jane',
                lastName: 'Doe'
            });

            expect(EmailService.recipient(account)).toEqual(jane);
        });
    });

    describe('send', () => {
        it.each(['https://portal.example.com', 'https://portal.example.com/', 'https://portal.example.com////'])(
            'builds the same link when PORTAL_URL is %s',
            async (portalURL) => {
                process.env.PORTAL_URL = portalURL;

                try {
                    await service.send(EmailJob.Invitation, {
                        expiresAt: '2026-12-08T12:00:00.000Z',
                        invitationToken: 'invite-token',
                        inviterName: 'Grace Hopper',
                        organizationName: 'Acme Plumbing',
                        recipient: { address: 'new@example.com' },
                        role: AccountRole.OrganizationAdmin
                    });
                } finally {
                    process.env.PORTAL_URL = 'https://portal.example.com/';
                }

                expect(mailerService.sendMail.mock.calls[0][0].context.url).toBe(
                    'https://portal.example.com/invitation/accept?token=invite-token'
                );
            }
        );

        it('sends an invitation, to the address alone when the invitee has no name yet', async () => {
            await service.send(EmailJob.Invitation, {
                expiresAt: '2026-12-08T12:00:00.000Z',
                invitationToken: 'invite-token',
                inviterName: 'Grace Hopper',
                organizationName: 'Acme Plumbing',
                recipient: { address: 'new@example.com' },
                role: AccountRole.OrganizationAdmin
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    brandName: 'Mayday Command',
                    expiresIn: '7 days',
                    inviterName: 'Grace Hopper',
                    organizationName: 'Acme Plumbing',
                    roleDescription:
                        "As an admin, you can manage your organization's members and see all of its tickets.",
                    roleLabel: 'Organization Admin',
                    url: 'https://portal.example.com/invitation/accept?token=invite-token'
                },
                subject: "You've been invited to Mayday Command",
                template: 'invitation',
                to: 'new@example.com'
            });
        });

        it.each([
            [AccountRole.OrganizationAdmin, 'Organization Admin', "manage your organization's members"],
            [AccountRole.OrganizationMember, 'Organization Member', 'open support tickets'],
            [AccountRole.PlatformAdmin, 'Platform Admin', 'manage agents, teams and settings'],
            [AccountRole.PlatformAgent, 'Platform Agent', 'work tickets']
        ])('describes the %s role in words, never as its raw value', async (role, label, description) => {
            await service.send(EmailJob.Invitation, {
                expiresAt: '2026-12-08T12:00:00.000Z',
                invitationToken: 'invite-token',
                inviterName: 'Grace Hopper',
                recipient: { address: 'new@example.com' },
                role
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith(
                expect.objectContaining({
                    context: expect.objectContaining({
                        roleDescription: expect.stringContaining(description),
                        roleLabel: label
                    })
                })
            );
        });

        it('sends a sign-in code with no link', async () => {
            await service.send(EmailJob.MFACode, {
                expiresAt: '2026-12-01T12:10:00.000Z',
                firstName: 'Jane',
                oneTimePasscode: '654321',
                recipient: jane
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    brandName: 'Mayday Command',
                    expiresIn: '10 minutes',
                    firstName: 'Jane',
                    oneTimePasscode: '654321'
                },
                subject: 'Your Mayday Command sign-in code',
                template: 'mfa-code',
                to: jane
            });
        });

        it('sends the password-changed notice', async () => {
            await service.send(EmailJob.PasswordChanged, { firstName: 'Jane', recipient: jane });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: { brandName: 'Mayday Command', firstName: 'Jane' },
                subject: 'Your Mayday Command password was changed',
                template: 'password-reset',
                to: jane
            });
        });

        it('sends a password reset link with the token in the query string', async () => {
            await service.send(EmailJob.PasswordReset, {
                expiresAt: '2026-12-01T12:15:00.000Z',
                firstName: 'Jane',
                recipient: jane,
                token: 'reset-token'
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    brandName: 'Mayday Command',
                    expiresIn: '15 minutes',
                    firstName: 'Jane',
                    url: 'https://portal.example.com/password/reset?token=reset-token'
                },
                subject: 'Reset your Mayday Command password',
                template: 'password-forgot',
                to: jane
            });
        });

        it('sends a ticket receipt with a link to the ticket and no message text', async () => {
            await service.send(EmailJob.TicketReceived, {
                firstName: 'Jane',
                recipient: jane,
                ticketID: 'ticket-1',
                ticketNumber: 1042,
                ticketSubject: 'Printer offline'
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    brandName: 'Mayday Command',
                    firstName: 'Jane',
                    openedByName: undefined,
                    ticketNumber: 1042,
                    ticketSubject: 'Printer offline',
                    url: 'https://portal.example.com/ticket/ticket-1'
                },
                subject: '[#1042] We received your request: Printer offline',
                template: 'ticket-received',
                to: jane
            });
        });

        it('names the staff member in the receipt when they opened the ticket for the requester', async () => {
            await service.send(EmailJob.TicketReceived, {
                firstName: 'Jane',
                openedByName: 'Ada Agent',
                recipient: jane,
                ticketID: 'ticket-1',
                ticketNumber: 1042,
                ticketSubject: 'Printer offline'
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith(
                expect.objectContaining({
                    context: expect.objectContaining({ openedByName: 'Ada Agent' })
                })
            );
        });

        it('sends a ticket reply notice with the author and a link, and no message text', async () => {
            await service.send(EmailJob.TicketReply, {
                authorName: 'Ada Agent',
                firstName: 'Jane',
                recipient: jane,
                ticketID: 'ticket-1',
                ticketNumber: 1042,
                ticketSubject: 'Printer offline'
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    authorName: 'Ada Agent',
                    brandName: 'Mayday Command',
                    firstName: 'Jane',
                    ticketNumber: 1042,
                    ticketSubject: 'Printer offline',
                    url: 'https://portal.example.com/ticket/ticket-1'
                },
                subject: '[#1042] New reply: Printer offline',
                template: 'ticket-reply',
                to: jane
            });
        });

        it.each([
            [TicketAlertReason.Assigned, 'Assigned to you'],
            [TicketAlertReason.CustomerReply, 'New customer reply'],
            [TicketAlertReason.NewTicket, 'New ticket assigned to you']
        ])('sends a staff alert for %s, with the person behind it and a link', async (reason, wording) => {
            await service.send(EmailJob.TicketStaffAlert, {
                actorName: 'Jane Doe',
                firstName: 'Ada',
                reason,
                recipient: { address: 'ada@example.com', name: 'Ada Agent' },
                ticketID: 'ticket-1',
                ticketNumber: 1042,
                ticketSubject: 'Printer offline'
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    actorName: 'Jane Doe',
                    brandName: 'Mayday Command',
                    firstName: 'Ada',
                    reason,
                    ticketNumber: 1042,
                    ticketSubject: 'Printer offline',
                    url: 'https://portal.example.com/ticket/ticket-1'
                },
                subject: `[#1042] ${wording}: Printer offline`,
                template: 'ticket-staff-alert',
                to: { address: 'ada@example.com', name: 'Ada Agent' }
            });
        });

        const statusNotices: [TicketStatus.Closed | TicketStatus.Resolved, boolean, string, number][] = [
            [TicketStatus.Resolved, false, 'Resolved', 7],
            [TicketStatus.Closed, false, 'Closed', 30],
            [TicketStatus.Closed, true, 'Closed', 30]
        ];

        it.each(statusNotices)(
            'sends a %s ticket notice (automatic: %s) with the days the timer allows',
            async (status, isAutomatic, label, days) => {
                await service.send(EmailJob.TicketStatus, {
                    firstName: 'Jane',
                    isAutomatic,
                    recipient: jane,
                    status,
                    ticketID: 'ticket-1',
                    ticketNumber: 1042,
                    ticketSubject: 'Printer offline'
                });

                expect(mailerService.sendMail).toHaveBeenCalledWith({
                    context: {
                        brandName: 'Mayday Command',
                        days,
                        firstName: 'Jane',
                        isAutomatic,
                        status,
                        ticketNumber: 1042,
                        ticketSubject: 'Printer offline',
                        url: 'https://portal.example.com/ticket/ticket-1'
                    },
                    subject: `[#1042] ${label}: Printer offline`,
                    template: 'ticket-status',
                    to: jane
                });
            }
        );

        it('sends the verification code and link', async () => {
            await service.send(EmailJob.Verification, {
                expiresAt: '2026-12-01T12:10:00.000Z',
                firstName: 'Jane',
                oneTimePasscode: '123456',
                recipient: jane,
                token: 'verify-token'
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    brandName: 'Mayday Command',
                    expiresIn: '10 minutes',
                    firstName: 'Jane',
                    oneTimePasscode: '123456',
                    url: 'https://portal.example.com/verify/email?token=verify-token'
                },
                subject: 'Verify your email for Mayday Command',
                template: 'verify-email',
                to: jane
            });
        });

        it('sends the welcome email with a link to sign in', async () => {
            await service.send(EmailJob.Welcome, { firstName: 'Jane', recipient: jane });

            expect(mailerService.sendMail).toHaveBeenCalledWith({
                context: {
                    brandName: 'Mayday Command',
                    firstName: 'Jane',
                    url: 'https://portal.example.com/login'
                },
                subject: 'Welcome to Mayday Command',
                template: 'welcome',
                to: jane
            });
        });

        it('encodes a token so it survives the query string', async () => {
            await service.send(EmailJob.PasswordReset, {
                expiresAt: '2026-12-01T12:15:00.000Z',
                firstName: 'Jane',
                recipient: jane,
                token: 'a+b/c='
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith(
                expect.objectContaining({
                    context: expect.objectContaining({
                        url: 'https://portal.example.com/password/reset?token=a%2Bb%2Fc%3D'
                    })
                })
            );
        });

        it('states the time actually left when a queued email is sent late', async () => {
            jest.setSystemTime(new Date('2026-12-01T12:04:00.000Z'));

            await service.send(EmailJob.MFACode, {
                expiresAt: '2026-12-01T12:10:00.000Z',
                firstName: 'Jane',
                oneTimePasscode: '654321',
                recipient: jane
            });

            expect(mailerService.sendMail).toHaveBeenCalledWith(
                expect.objectContaining({ context: expect.objectContaining({ expiresIn: '6 minutes' }) })
            );
        });

        it('passes a mail server error straight back, so the queue retries the job', async () => {
            const error = new Error('smtp down');
            mailerService.sendMail.mockRejectedValue(error);

            await expect(service.send(EmailJob.Welcome, { firstName: 'Jane', recipient: jane })).rejects.toBe(error);
            expect(logger.debug).not.toHaveBeenCalled();
        });
    });
});
