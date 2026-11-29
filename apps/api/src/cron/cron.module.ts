// NPM Modules
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

// Custom Modules
import CronService from './cron.service';
import MessageQueueModule from 'src/message-queue/mq.module';
import TicketModule from 'src/ticket/ticket.module';

/** Wires up the scheduler and the API's scheduled jobs. `MessageQueueModule` provides the failed-job cleanup and
 * `TicketModule` the ticket timers. */
@Module({
    imports: [MessageQueueModule, ScheduleModule.forRoot(), TicketModule],
    providers: [CronService]
})
export default class CronModule {}
