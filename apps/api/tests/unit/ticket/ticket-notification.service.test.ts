// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import EmailService from 'src/email/email.service';
import LoggerService from 'src/logger/logger.service';
import TicketNotificationService from 'src/ticket/ticket-notification.service';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import TicketAlertReason from 'src/utils/enums/TicketAlertReason.enum';

describe('TicketNotificationService', () => {
    let service: TicketNotificationService;
    let emailService: { queue: jest.Mock };
    let logger: { error: jest.Mock };

    const customer = {
        email: 'jane@example.com',
        firstName: 'Jane',
        id: 'customer-1',
        isActive: true,
        lastName: 'Doe',
        role: AccountRole.OrganizationMember
    };
    const agent = {
        email: 'ada@example.com',
        firstName: 'Ada',
        id: 'agent-1',
        isActive: true,
        lastName: 'Agent',
        role: AccountRole.PlatformAgent
    };
    const otherAgent = {
        email: 'grace@example.com',
        firstName: 'Grace',
        id: 'agent-2',
        isActive: true,
        lastName: 'Hopper',
        role: AccountRole.PlatformAgent
    };

    const unassigned = { id: 'ticket-1', number: 1042, requester: customer, subject: 'Printer offline' };
    const assigned = { ...unassigned, assignedAccount: agent };

    /** What every email about the ticket carries. */
    const ticketFields = { ticketID: 'ticket-1', ticketNumber: 1042, ticketSubject: 'Printer offline' };

    beforeEach(async () => {
        emailService = { queue: jest.fn().mockResolvedValue(undefined) };
        logger = { error: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TicketNotificationService,
                { provide: EmailService, useValue: emailService },
                { provide: LoggerService, useValue: logger }
            ]
        }).compile();

        service = module.get(TicketNotificationService);
    });

    describe('created', () => {
        it('sends the requester a receipt, and nothing else when nobody is assigned', async () => {
            await service.created(unassigned, customer);

            expect(emailService.queue).toHaveBeenCalledTimes(1);
            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketReceived, {
                ...ticketFields,
                firstName: 'Jane',
                openedByName: undefined,
                recipient: { address: 'jane@example.com', name: 'Jane Doe' }
            });
        });

        it('names the staff member in the receipt, and alerts the assignee, when staff open it assigned', async () => {
            await service.created(assigned, otherAgent);

            expect(emailService.queue).toHaveBeenCalledTimes(2);
            expect(emailService.queue).toHaveBeenCalledWith(
                EmailJob.TicketReceived,
                expect.objectContaining({ openedByName: 'Grace Hopper' })
            );
            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketStaffAlert, {
                ...ticketFields,
                actorName: 'Grace Hopper',
                firstName: 'Ada',
                reason: TicketAlertReason.NewTicket,
                recipient: { address: 'ada@example.com', name: 'Ada Agent' }
            });
        });

        it('does not alert a creator who assigned the ticket to themselves', async () => {
            await service.created(assigned, agent);

            expect(emailService.queue).toHaveBeenCalledTimes(1);
            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketReceived, expect.anything());
        });

        it('sends nothing to a deactivated requester or assignee', async () => {
            await service.created(
                {
                    ...assigned,
                    assignedAccount: { ...agent, isActive: false },
                    requester: { ...customer, isActive: false }
                },
                otherAgent
            );

            expect(emailService.queue).not.toHaveBeenCalled();
        });
    });

    describe('assigned', () => {
        it('alerts the new assignee', async () => {
            await service.assigned(assigned, otherAgent);

            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketStaffAlert, {
                ...ticketFields,
                actorName: 'Grace Hopper',
                firstName: 'Ada',
                reason: TicketAlertReason.Assigned,
                recipient: { address: 'ada@example.com', name: 'Ada Agent' }
            });
        });

        it('sends nothing when they assigned it to themselves', async () => {
            await service.assigned(assigned, agent);

            expect(emailService.queue).not.toHaveBeenCalled();
        });

        it('sends nothing when the ticket was unassigned', async () => {
            await service.assigned(unassigned, agent);

            expect(emailService.queue).not.toHaveBeenCalled();
        });
    });

    describe('replied', () => {
        it('tells the requester about a staff reply', async () => {
            await service.replied(assigned, agent, false);

            expect(emailService.queue).toHaveBeenCalledTimes(1);
            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketReply, {
                ...ticketFields,
                authorName: 'Ada Agent',
                firstName: 'Jane',
                recipient: { address: 'jane@example.com', name: 'Jane Doe' }
            });
        });

        it('alerts the assignee about a customer reply', async () => {
            await service.replied(assigned, customer, false);

            expect(emailService.queue).toHaveBeenCalledTimes(1);
            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketStaffAlert, {
                ...ticketFields,
                actorName: 'Jane Doe',
                firstName: 'Ada',
                reason: TicketAlertReason.CustomerReply,
                recipient: { address: 'ada@example.com', name: 'Ada Agent' }
            });
        });

        it('treats an account with no role as a customer', async () => {
            await service.replied(assigned, { ...customer, role: null }, false);

            expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketStaffAlert, expect.anything());
        });

        it('sends nothing for a customer reply on an unassigned ticket', async () => {
            await service.replied(unassigned, customer, false);

            expect(emailService.queue).not.toHaveBeenCalled();
        });

        it('emails nobody about an internal note, from staff or anyone else', async () => {
            await service.replied(assigned, agent, true);
            await service.replied(assigned, otherAgent, true);
            await service.replied(assigned, customer, true);

            expect(emailService.queue).not.toHaveBeenCalled();
        });

        it('sends nothing when the requester is the staff author, or is deactivated', async () => {
            await service.replied({ ...assigned, requester: { ...agent } }, agent, false);
            await service.replied({ ...assigned, requester: { ...customer, isActive: false } }, agent, false);

            expect(emailService.queue).not.toHaveBeenCalled();
        });
    });

    describe('statusChanged', () => {
        it.each([TicketStatus.Closed, TicketStatus.Resolved])(
            'tells the requester staff moved it to %s',
            async (status) => {
                await service.statusChanged(assigned, status, agent);

                expect(emailService.queue).toHaveBeenCalledWith(EmailJob.TicketStatus, {
                    ...ticketFields,
                    firstName: 'Jane',
                    isAutomatic: false,
                    recipient: { address: 'jane@example.com', name: 'Jane Doe' },
                    status
                });
            }
        );

        it('marks the email automatic when the timer sweep closed the ticket', async () => {
            await service.statusChanged(assigned, TicketStatus.Closed, null);

            expect(emailService.queue).toHaveBeenCalledWith(
                EmailJob.TicketStatus,
                expect.objectContaining({ isAutomatic: true, status: TicketStatus.Closed })
            );
        });

        it.each([
            TicketStatus.Blocked,
            TicketStatus.Locked,
            TicketStatus.Open,
            TicketStatus.Pending,
            TicketStatus.Testing
        ])('sends nothing for %s', async (status) => {
            await service.statusChanged(assigned, status, agent);

            expect(emailService.queue).not.toHaveBeenCalled();
        });

        it('sends nothing when the requester closed their own ticket, or is deactivated', async () => {
            await service.statusChanged(assigned, TicketStatus.Closed, customer);
            await service.statusChanged(
                { ...assigned, requester: { ...customer, isActive: false } },
                TicketStatus.Closed,
                agent
            );

            expect(emailService.queue).not.toHaveBeenCalled();
        });
    });

    describe('a requester who can no longer see the ticket', () => {
        const hidden = { ...unassigned, requester: null };

        it('is sent no receipt, reply or status email', async () => {
            await service.created(hidden, agent);
            await service.replied(hidden, agent, false);
            await service.statusChanged(hidden, TicketStatus.Closed, agent);

            expect(emailService.queue).not.toHaveBeenCalled();
        });
    });

    describe('when the queue fails', () => {
        it('logs the failure and carries on, so the saved change is not undone', async () => {
            const error = new Error('redis down');
            emailService.queue.mockRejectedValue(error);

            await expect(service.created(assigned, otherAgent)).resolves.toBeUndefined();

            expect(emailService.queue).toHaveBeenCalledTimes(2);
            expect(logger.error).toHaveBeenCalledTimes(2);
            expect(logger.error).toHaveBeenCalledWith(
                'Could not queue ticket-received for ticket 1042: redis down',
                error.stack,
                'TicketNotificationService-created'
            );
        });

        it('logs a failure that is not an Error too', async () => {
            emailService.queue.mockRejectedValue('boom');

            await service.assigned(assigned, otherAgent);

            expect(logger.error).toHaveBeenCalledWith(
                'Could not queue ticket-staff-alert for ticket 1042: boom',
                undefined,
                'TicketNotificationService-alertAssignee'
            );
        });
    });
});
