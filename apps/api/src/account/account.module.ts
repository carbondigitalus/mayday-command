// NPM Modules
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import AccountController from './account.controller';
import AccountService from './account.service';
import AuditModule from 'src/audit/audit.module';
import AuthModule from 'src/auth/auth.module';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import EmailModule from 'src/email/email.module';
import MFAModule from 'src/mfa/mfa.module';
import AccessTokenStrategy from 'src/utils/strategy/AccessTokenStrategy.strategy';
import VerificationModule from 'src/verification/verification.module';

@Module({
    imports: [
        AuditModule,
        forwardRef(() => AuthModule),
        EmailModule,
        MFAModule,
        TypeOrmModule.forFeature([Account, Membership]),
        VerificationModule
    ],
    exports: [AccountService, TypeOrmModule],
    controllers: [AccountController],
    providers: [AccessTokenStrategy, AccountService]
})
export default class AccountModule {}
