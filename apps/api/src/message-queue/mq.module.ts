// NPM Modules
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import MessageQueueController from './mq.controller';
import { emailQueueName, failedJobRetentionMS, getQueueRootOptions } from './mq.options';
import MessageQueueService from './mq.service';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';

/** The Redis-backed job queue, and the staff routes for it. It registers the email queue: each job is tried 3 times
 * with exponential backoff from 2 seconds, removed once it succeeds, and kept for {@link failedJobRetentionMS} if it
 * fails. `BullModule` is exported so `EmailModule` can inject the queue; the account repository serves `RolesGuard`. */
@Module({
    controllers: [MessageQueueController],
    exports: [BullModule, MessageQueueService],
    imports: [
        BullModule.forRootAsync({
            inject: [ConfigService],
            useFactory: getQueueRootOptions
        }),
        BullModule.registerQueue({
            defaultJobOptions: {
                attempts: 3,
                backoff: {
                    delay: 2000,
                    type: 'exponential'
                },
                removeOnComplete: true,
                removeOnFail: { age: failedJobRetentionMS / 1000 }
            },
            name: emailQueueName
        }),
        TypeOrmModule.forFeature([Account, Membership])
    ],
    providers: [MessageQueueService]
})
export default class MessageQueueModule {}
