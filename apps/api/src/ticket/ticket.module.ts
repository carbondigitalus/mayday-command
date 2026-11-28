// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import TicketController from './ticket.controller';
import TicketService from './ticket.service';
import AssetsModule from 'src/assets/assets.module';
import Account from 'src/database/account.entity';
import Department from 'src/database/department.entity';
import Organization from 'src/database/organization.entity';
import Tag from 'src/database/tag.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import TicketMessage from 'src/database/ticket-message.entity';
import Ticket from 'src/database/ticket.entity';

/** Wires up tickets. `AssetsModule` stores attachments; the account repository also serves `RolesGuard`. */
@Module({
    controllers: [TicketController],
    exports: [TicketService, TypeOrmModule],
    imports: [
        AssetsModule,
        TypeOrmModule.forFeature([Account, Department, Organization, Tag, Ticket, TicketEvent, TicketMessage])
    ],
    providers: [TicketService]
})
export default class TicketModule {}
