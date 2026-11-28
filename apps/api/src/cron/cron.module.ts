// NPM Modules
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

// Custom Modules
import CronService from './cron.service';
import TicketModule from 'src/ticket/ticket.module';

/** Wires up the scheduler and the API's scheduled jobs. `TicketModule` provides the ticket timers. */
@Module({
    imports: [ScheduleModule.forRoot(), TicketModule],
    providers: [CronService]
})
export default class CronModule {}
