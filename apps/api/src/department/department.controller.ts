// NPM Modules
import {
    Body,
    ClassSerializerInterceptor,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    UseGuards,
    UseInterceptors
} from '@nestjs/common';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import DepartmentService from './department.service';
import DepartmentCreateDTO from './dto/create.dto';
import DepartmentMemberDTO from './dto/member.dto';
import DepartmentUpdateDTO from './dto/update.dto';
import Account from 'src/database/account.entity';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** Route /department */
@UseInterceptors(ClassSerializerInterceptor)
@Controller('department')
export default class DepartmentController {
    constructor(private departmentService: DepartmentService) {}

    /** `POST /department/member/:departmentID`: adds the platform admin or agent named by `accountID` in the body to
     * the department. Platform admin only. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Post('member/:departmentID')
    departmentAddMember(@Param('departmentID', ParseUUIDPipe) departmentID: string, @Body() data: DepartmentMemberDTO) {
        return this.departmentService.addMember(departmentID, data.accountID);
    }

    /** `POST /department`: creates a department. Platform admin only. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Post()
    departmentCreateOne(@Body() data: DepartmentCreateDTO) {
        return this.departmentService.create(data);
    }

    /** `GET /department`: the departments to pick from. Any role; platform admins and agents also see inactive ones and
     * each department's `memberCount`. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Get()
    departmentReadAll(@GetAccountData('account') account: Account) {
        return this.departmentService.readAll(account);
    }

    /** `GET /department/mine`: the active departments the signed-in account belongs to. Platform admin or agent. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get('mine')
    departmentReadMine(@GetAccountData('account') account: Account) {
        return this.departmentService.readMine(account);
    }

    /** `GET /department/:departmentID`: one department with its members. Platform admin or agent. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get(':departmentID')
    departmentReadOne(@Param('departmentID', ParseUUIDPipe) departmentID: string) {
        return this.departmentService.readOne(departmentID);
    }

    /** `DELETE /department/member/:departmentID`: removes the account named by `accountID` in the body from the
     * department, unassigning it from the department's active tickets. Platform admin only. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Delete('member/:departmentID')
    departmentRemoveMember(
        @Param('departmentID', ParseUUIDPipe) departmentID: string,
        @Body() data: DepartmentMemberDTO,
        @GetAccountData('account') account: Account
    ) {
        return this.departmentService.removeMember(departmentID, data.accountID, account);
    }

    /** `PATCH /department/:departmentID`: updates the department's name, code or active state. Setting `isActive` to
     * false retires it and sends its active tickets back to the unassigned queue. Platform admin only. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Patch(':departmentID')
    departmentUpdateOne(
        @Param('departmentID', ParseUUIDPipe) departmentID: string,
        @Body() data: DepartmentUpdateDTO,
        @GetAccountData('account') account: Account
    ) {
        return this.departmentService.update(departmentID, data, account);
    }
}
