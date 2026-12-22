// NPM Modules
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import AccountModule from './account/account.module';
import AssetsModule from './assets/assets.module';
import AuditModule from './audit/audit.module';
import AuthModule from './auth/auth.module';
import CronModule from './cron/cron.module';
import Account from './database/account.entity';
import Asset from './database/asset.entity';
import AuditEvent from './database/audit-event.entity';
import Invitation from './database/invitation.entity';
import Membership from './database/membership.entity';
import MFAChallenge from './database/mfa-challenge.entity';
import Organization from './database/organization.entity';
import Team from './database/team.entity';
import TicketEvent from './database/ticket-event.entity';
import TicketMessage from './database/ticket-message.entity';
import TicketTag from './database/ticket-tag.entity';
import Ticket from './database/ticket.entity';
import EmailModule from './email/email.module';
import InvitationModule from './invitation/invitation.module';
import LoggerModule from './logger/logger.module';
import MembershipModule from './membership/membership.module';
import MessageQueueModule from './message-queue/mq.module';
import MFAModule from './mfa/mfa.module';
import CreateAuditEvent1797854400000 from './migrations/1797854400000-create-audit-event';
import OrganizationModule from './organization/organization.module';
import TeamModule from './team/team.module';
import TicketTagModule from './ticket-tag/ticket-tag.module';
import TicketModule from './ticket/ticket.module';
import JWTExceptionFilter from './utils/filters/JWTException.filter';
import TooManyRequestsFilter from './utils/filters/TooManyRequests.filter';
import TypeORMExceptionFilter from './utils/filters/TypeORMException.filter';
import serializeSchemaLoading from './utils/helpers/serializeSchemaLoading';
import VerificationModule from './verification/verification.module';

/** Applied before the database connects, since `synchronize` reads the schema as soon as it does. */
serializeSchemaLoading();

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: `.env.${process.env.NODE_ENV}`,
            isGlobal: true
        }),
        // app-wide ceiling per IP; sensitive routes tighten it with StrictThrottle
        // an IPv6 client is counted by its /64, the block one subscriber holds, so rotating addresses within it
        // doesn't give a fresh limit
        ThrottlerModule.forRoot({
            ipv6SubnetPrefix: 64,
            throttlers: [{ limit: 120, name: 'default', ttl: 60 * 1000 }]
        }),
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT),
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_TABLE,
            entities: [
                Account,
                Asset,
                AuditEvent,
                Invitation,
                Membership,
                MFAChallenge,
                Organization,
                Team,
                Ticket,
                TicketEvent,
                TicketMessage,
                TicketTag
            ],
            /** The audit table is made by a migration, not by `synchronize`, because its triggers can't be. */
            migrations: [CreateAuditEvent1797854400000],
            migrationsRun: true,
            ssl:
                process.env.DB_SSL === 'true'
                    ? {
                          rejectUnauthorized: true
                      }
                    : false,
            synchronize: true
        }),
        AccountModule,
        AssetsModule,
        AuditModule,
        AuthModule,
        CronModule,
        EmailModule,
        InvitationModule,
        LoggerModule,
        MembershipModule,
        MessageQueueModule,
        MFAModule,
        OrganizationModule,
        TicketTagModule,
        TeamModule,
        TicketModule,
        VerificationModule
    ],
    controllers: [],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard
        },
        {
            provide: APP_FILTER,
            useClass: JWTExceptionFilter
        },
        {
            provide: APP_FILTER,
            useClass: TypeORMExceptionFilter
        },
        {
            provide: APP_FILTER,
            useClass: TooManyRequestsFilter
        }
    ]
})
export default class AppModule {}
