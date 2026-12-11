// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import DepartmentController from './department.controller';
import DepartmentService from './department.service';
import Account from 'src/database/account.entity';
import Department from 'src/database/department.entity';
import Membership from 'src/database/membership.entity';

/** Wires up departments. The account repository is registered for `RolesGuard` and for checking that a new member
 * has a platform role. */
@Module({
    controllers: [DepartmentController],
    exports: [DepartmentService, TypeOrmModule],
    imports: [TypeOrmModule.forFeature([Account, Department, Membership])],
    providers: [DepartmentService]
})
export default class DepartmentModule {}
