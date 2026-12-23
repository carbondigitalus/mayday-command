// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import InvitationController from './invitation.controller';
import InvitationService from './invitation.service';
import AccountModule from 'src/account/account.module';
import AuditModule from 'src/audit/audit.module';
import AuthModule from 'src/auth/auth.module';
import Account from 'src/database/account.entity';
import Invitation from 'src/database/invitation.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import EmailModule from 'src/email/email.module';

/** Wires up the Invitation create/accept flow and its dependencies on AuthService (token generation), AccountService
 * (role and membership on accept), and the email module (the invite email). */
@Module({
    controllers: [InvitationController],
    exports: [TypeOrmModule],
    imports: [
        AccountModule,
        AuditModule,
        AuthModule,
        EmailModule,
        TypeOrmModule.forFeature([Account, Invitation, Membership, Organization])
    ],
    providers: [InvitationService]
})
export default class InvitationModule {}
