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
import {
    ApiCookieAuth,
    ApiCreatedResponse,
    ApiOkResponse,
    ApiTags,
    getSchemaPath,
    SchemaObject
} from '@nestjs/swagger';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import DepartmentService from './department.service';
import DepartmentCreateDTO from './dto/create.dto';
import DepartmentMemberDTO from './dto/member.dto';
import DepartmentUpdateDTO from './dto/update.dto';
import Account from 'src/database/account.entity';
import Department from 'src/database/department.entity';
import memberSchema from 'src/utils/constants/member-schema';
import successSchema from 'src/utils/constants/success-schema';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** A department with its members, as `GET /department/:departmentID` returns it: only the member fields a staff list
 * needs. */
const departmentDetailSchema: SchemaObject = {
    properties: {
        accountList: { items: memberSchema, type: 'array' },
        code: { type: 'string' },
        createdOn: { format: 'date-time', type: 'string' },
        id: { format: 'uuid', type: 'string' },
        isActive: { type: 'boolean' },
        name: { type: 'string' },
        updatedOn: { format: 'date-time', type: 'string' }
    },
    required: ['accountList', 'code', 'createdOn', 'id', 'isActive', 'name', 'updatedOn'],
    type: 'object'
};

/** Route /department */
@ApiTags('Department')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('department')
export default class DepartmentController {
    constructor(private departmentService: DepartmentService) {}

    /** `POST /department/member/:departmentID`: adds the platform admin or agent named by `accountID` in the body to
     * the department. Platform admin only. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The account is added.', schema: successSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Post('member/:departmentID')
    departmentAddMember(@Param('departmentID', ParseUUIDPipe) departmentID: string, @Body() data: DepartmentMemberDTO) {
        return this.departmentService.addMember(departmentID, data.accountID);
    }

    /** `POST /department`: creates a department. Platform admin only. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Post()
    departmentCreateOne(@Body() data: DepartmentCreateDTO) {
        return this.departmentService.create(data);
    }

    /** `GET /department`: the departments to pick from. Any role; platform admins and agents also see inactive ones and
     * each department's `memberCount`. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'The departments, ordered by name.',
        schema: {
            items: {
                allOf: [{ $ref: getSchemaPath(Department) }],
                properties: { memberCount: { description: 'Only for platform admins and agents.', type: 'integer' } }
            },
            type: 'array'
        }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Get()
    departmentReadAll(@GetAccountData('account') account: Account) {
        return this.departmentService.readAll(account);
    }

    /** `GET /department/mine`: the active departments the signed-in account belongs to. Platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'The departments, ordered by name.',
        schema: {
            items: {
                properties: {
                    code: { type: 'string' },
                    id: { format: 'uuid', type: 'string' },
                    name: { type: 'string' }
                },
                required: ['code', 'id', 'name'],
                type: 'object'
            },
            type: 'array'
        }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get('mine')
    departmentReadMine(@GetAccountData('account') account: Account) {
        return this.departmentService.readMine(account);
    }

    /** `GET /department/:departmentID`: one department with its members. Platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ schema: departmentDetailSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get(':departmentID')
    departmentReadOne(@Param('departmentID', ParseUUIDPipe) departmentID: string) {
        return this.departmentService.readOne(departmentID);
    }

    /** `DELETE /department/member/:departmentID`: removes the account named by `accountID` in the body from the
     * department, unassigning it from the department's active tickets. Platform admin only. */
    @ApiCookieAuth()
    @ApiOkResponse({ description: 'The account is removed.', schema: successSchema })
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
    @ApiCookieAuth()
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
