// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import TicketTagController from './ticket-tag.controller';
import TicketTagService from './ticket-tag.service';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import TicketTag from 'src/database/ticket-tag.entity';

/** Wires up ticket tags. The account repository is registered for `RolesGuard`. */
@Module({
    controllers: [TicketTagController],
    exports: [TicketTagService, TypeOrmModule],
    imports: [TypeOrmModule.forFeature([Account, Membership, TicketTag])],
    providers: [TicketTagService]
})
export default class TicketTagModule {}
