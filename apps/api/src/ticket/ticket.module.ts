// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import TicketController from './ticket.controller';
import TicketNotificationService from './ticket-notification.service';
import TicketService from './ticket.service';
import AssetsModule from 'src/assets/assets.module';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import Team from 'src/database/team.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import TicketMessage from 'src/database/ticket-message.entity';
import TicketTag from 'src/database/ticket-tag.entity';
import Ticket from 'src/database/ticket.entity';
import EmailModule from 'src/email/email.module';

/** Wires up tickets. `AssetsModule` stores attachments, `EmailModule` queues the notification emails, and the account
 * repository also serves `RolesGuard`. */
@Module({
    controllers: [TicketController],
    exports: [TicketService, TypeOrmModule],
    imports: [
        AssetsModule,
        EmailModule,
        TypeOrmModule.forFeature([
            Account,
            Membership,
            Organization,
            Team,
            Ticket,
            TicketEvent,
            TicketMessage,
            TicketTag
        ])
    ],
    providers: [TicketNotificationService, TicketService]
})
export default class TicketModule {}
