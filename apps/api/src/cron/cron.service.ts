// NPM Modules
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

// Custom Modules
import TicketService from 'src/ticket/ticket.service';

/** The API's scheduled jobs. Each one only triggers work that lives in its own module's service. */
@Injectable()
export default class CronService {
    /** The ticket service, whose timers run hourly. */
    constructor(private ticketService: TicketService) {}

    /** Every hour, on the hour: auto-closes resolved and pending tickets and locks closed ones once their time is up.
     * Every API instance fires it, but only one does the work (see `TicketService.applyTimers`). */
    @Cron(CronExpression.EVERY_HOUR, { name: 'ticketTimers' })
    async runTicketTimers() {
        await this.ticketService.applyTimers();
    }
}
