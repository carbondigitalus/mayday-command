// NPM Modules
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

// Custom Modules
import MessageQueueService from 'src/message-queue/mq.service';
import TicketService from 'src/ticket/ticket.service';

/** The API's scheduled jobs. Each one only triggers work that lives in its own module's service. */
@Injectable()
export default class CronService {
    /** The message-queue service, whose expired failed jobs are cleared daily, and the ticket service, whose timers
     * run hourly. */
    constructor(
        private messageQueueService: MessageQueueService,
        private ticketService: TicketService
    ) {}

    /** Every day at 3 AM: removes failed email jobs past their 7-day retention, along with the codes and tokens they
     * hold (see `MessageQueueService.removeExpiredFailedJobs`). */
    @Cron(CronExpression.EVERY_DAY_AT_3AM, { name: 'failedEmailJobs' })
    async removeExpiredFailedEmailJobs() {
        await this.messageQueueService.removeExpiredFailedJobs();
    }

    /** Every hour, on the hour: auto-closes resolved and pending tickets and locks closed ones once their time is up.
     * Every API instance fires it, but only one does the work (see `TicketService.applyTimers`). */
    @Cron(CronExpression.EVERY_HOUR, { name: 'ticketTimers' })
    async runTicketTimers() {
        await this.ticketService.applyTimers();
    }
}
