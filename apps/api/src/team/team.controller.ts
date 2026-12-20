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
import TeamCreateDTO from './dto/create.dto';
import TeamMemberDTO from './dto/member.dto';
import TeamUpdateDTO from './dto/update.dto';
import TeamService from './team.service';
import Account from 'src/database/account.entity';
import Team from 'src/database/team.entity';
import memberSchema from 'src/utils/constants/member-schema';
import successSchema from 'src/utils/constants/success-schema';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** A team with its members, as `GET /team/:teamID` returns it: only the member fields a staff list
 * needs. */
const teamDetailSchema: SchemaObject = {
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

/** Route /team */
@ApiTags('Team')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('team')
export default class TeamController {
    constructor(private teamService: TeamService) {}

    /** `POST /team/member/:teamID`: adds the platform admin or agent named by `accountID` in the body to
     * the team. Platform admin only. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The account is added.', schema: successSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Post('member/:teamID')
    teamAddMember(@Param('teamID', ParseUUIDPipe) teamID: string, @Body() data: TeamMemberDTO) {
        return this.teamService.addMember(teamID, data.accountID);
    }

    /** `POST /team`: creates a team. Platform admin only. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Post()
    teamCreateOne(@Body() data: TeamCreateDTO) {
        return this.teamService.create(data);
    }

    /** `GET /team`: the teams to pick from. Any role; platform admins and agents also see inactive ones and
     * each team's `memberCount`. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'The teams, ordered by name.',
        schema: {
            items: {
                allOf: [{ $ref: getSchemaPath(Team) }],
                properties: { memberCount: { description: 'Only for platform admins and agents.', type: 'integer' } }
            },
            type: 'array'
        }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Get()
    teamReadAll(@GetAccountData('account') account: Account) {
        return this.teamService.readAll(account);
    }

    /** `GET /team/mine`: the active teams the signed-in account belongs to. Platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'The teams, ordered by name.',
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
    teamReadMine(@GetAccountData('account') account: Account) {
        return this.teamService.readMine(account);
    }

    /** `GET /team/:teamID`: one team with its members. Platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ schema: teamDetailSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get(':teamID')
    teamReadOne(@Param('teamID', ParseUUIDPipe) teamID: string) {
        return this.teamService.readOne(teamID);
    }

    /** `DELETE /team/member/:teamID`: removes the account named by `accountID` in the body from the
     * team, unassigning it from the team's active tickets. Platform admin only. */
    @ApiCookieAuth()
    @ApiOkResponse({ description: 'The account is removed.', schema: successSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Delete('member/:teamID')
    teamRemoveMember(
        @Param('teamID', ParseUUIDPipe) teamID: string,
        @Body() data: TeamMemberDTO,
        @GetAccountData('account') account: Account
    ) {
        return this.teamService.removeMember(teamID, data.accountID, account);
    }

    /** `PATCH /team/:teamID`: updates the team's name, code or active state. Setting `isActive` to
     * false retires it and sends its active tickets back to the unassigned queue. Platform admin only. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Patch(':teamID')
    teamUpdateOne(
        @Param('teamID', ParseUUIDPipe) teamID: string,
        @Body() data: TeamUpdateDTO,
        @GetAccountData('account') account: Account
    ) {
        return this.teamService.update(teamID, data, account);
    }
}
