// NPM Modules
import { CronExpression, ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { Test, TestingModule } from '@nestjs/testing';

// Custom Modules
import CronService from 'src/cron/cron.service';
import TicketService from 'src/ticket/ticket.service';

describe('CronService', () => {
    let module: TestingModule;
    let ticketService: { applyTimers: jest.Mock };

    beforeEach(async () => {
        ticketService = { applyTimers: jest.fn() };

        module = await Test.createTestingModule({
            imports: [ScheduleModule.forRoot()],
            providers: [CronService, { provide: TicketService, useValue: ticketService }]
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
});
