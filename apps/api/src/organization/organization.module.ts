// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import OrganizationController from './organization.controller';
import OrganizationService from './organization.service';
import AccountModule from 'src/account/account.module';
import AssetsModule from 'src/assets/assets.module';
import AuditModule from 'src/audit/audit.module';
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';

/** Wires up Organization CRUD. The membership repository is registered for `RolesGuard`'s check,
 * `AccountModule` for the creator joining what they create, `AssetsModule` for the logo, and `AuditModule` for recording
 * removals. */
@Module({
    controllers: [OrganizationController],
    exports: [OrganizationService, TypeOrmModule],
    imports: [AccountModule, AssetsModule, AuditModule, TypeOrmModule.forFeature([Account, Membership, Organization])],
    providers: [OrganizationService]
})
export default class OrganizationModule {}
