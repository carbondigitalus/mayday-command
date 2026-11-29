// NPM Modules
import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Custom Modules
import { getEmailConnectionOptions } from './email.connection';
import EmailProcessor from './email.processor';
import EmailService from './email.service';
import MessageQueueModule from 'src/message-queue/mq.module';

/** Transactional email: the install-wide sender for password resets, codes, invitations and verification. It owns
 * the mail connection (see {@link getEmailConnectionOptions}), and sends each email from the queue. */
@Module({
    exports: [EmailService],
    imports: [
        MailerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: getEmailConnectionOptions
        }),
        MessageQueueModule
    ],
    providers: [EmailProcessor, EmailService]
})
export default class EmailModule {}
