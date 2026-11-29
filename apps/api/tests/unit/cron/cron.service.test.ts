// NPM Modules
import { CronExpression, ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { Test, TestingModule } from '@nestjs/testing';

// Custom Modules
import CronService from 'src/cron/cron.service';
import MessageQueueService from 'src/message-queue/mq.service';
import TicketService from 'src/ticket/ticket.service';

describe('CronService', () => {
    let module: TestingModule;
    let messageQueueService: { removeExpiredFailedJobs: jest.Mock };
    let ticketService: { applyTimers: jest.Mock };

    beforeEach(async () => {
        messageQueueService = { removeExpiredFailedJobs: jest.fn() };
        ticketService = { applyTimers: jest.fn() };

        module = await Test.createTestingModule({
            imports: [ScheduleModule.forRoot()],
            providers: [
                CronService,
                { provide: MessageQueueService, useValue: messageQueueService },
                { provide: TicketService, useValue: ticketService }
            ]
        }).compile();

        await module.init();
    });

    afterEach(async () => {
        await module.close();
    });

    it('registers the ticket timers to run every hour, on the hour', () => {
        const job = module.get(SchedulerRegistry).getCronJob('ticketTimers');

        expect(job.cronTime.source).toBe(CronExpression.EVERY_HOUR);
    });

    it('hands the work to the ticket service', async () => {
        await module.get(CronService).runTicketTimers();

        expect(ticketService.applyTimers).toHaveBeenCalledTimes(1);
    });

    it('registers the failed email job cleanup to run daily at 3 AM', () => {
        const job = module.get(SchedulerRegistry).getCronJob('failedEmailJobs');

        expect(job.cronTime.source).toBe(CronExpression.EVERY_DAY_AT_3AM);
    });

    it('hands the cleanup to the message-queue service', async () => {
        await module.get(CronService).removeExpiredFailedEmailJobs();

        expect(messageQueueService.removeExpiredFailedJobs).toHaveBeenCalledTimes(1);
    });
});
