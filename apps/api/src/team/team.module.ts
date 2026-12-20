// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import TeamController from './team.controller';
import TeamService from './team.service';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import Team from 'src/database/team.entity';

/** Wires up teams. The account repository is registered for `RolesGuard` and for checking that a new member
 * has a platform role. */
@Module({
    controllers: [TeamController],
    exports: [TeamService, TypeOrmModule],
    imports: [TypeOrmModule.forFeature([Account, Membership, Team])],
    providers: [TeamService]
})
export default class TeamModule {}
