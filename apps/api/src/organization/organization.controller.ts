// NPM Modules
import {
    Body,
    ClassSerializerInterceptor,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    UploadedFile,
    UseGuards,
    UseInterceptors
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

// Shared Modules
import { organizationManagerRoles, organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import OrganizationService from './organization.service';
import OrganizationCreateDTO from './dto/create.dto';
import OrganizationRoleChangeDTO from './dto/role-change.dto';
import OrganizationUpdateDTO from './dto/update.dto';
import AssetsService from 'src/assets/assets.service';
import Account from 'src/database/account.entity';
import memberSchema from 'src/utils/constants/member-schema';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** Route /organization */
@ApiTags('Organization')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('organization')
export default class OrganizationController {
    constructor(private organizationService: OrganizationService) {}

    /** `PATCH /organization/:organizationID/member/:accountID`: sets a member's role in this organization, including
     * an organization admin demoting themselves, but never the last admin. organization:admin of it, or a platform
     * admin. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: "The member's ID and their role in this organization.",
        schema: {
            properties: {
                id: { format: 'uuid', type: 'string' },
                role: { enum: organizationRoles, type: 'string' }
            },
            required: ['id', 'role'],
            type: 'object'
        }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole([AccountRole.OrganizationAdmin, AccountRole.PlatformAdmin], 'organizationID')
    @Patch(':organizationID/member/:accountID')
    organizationChangeMemberRole(
        @Param('organizationID') organizationID: string,
        @Param('accountID') accountID: string,
        @Body() data: OrganizationRoleChangeDTO,
        @GetAccountData('account') account: Account
    ) {
        return this.organizationService.changeMemberRole(organizationID, accountID, data.role, account);
    }

    /** `POST /organization`: creates an organization. Any signed-in account; a platform admin or agent doesn't join
     * it, and anyone else joins it as its organization:admin. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard)
    @Post()
    organizationCreateOne(@Body() data: OrganizationCreateDTO, @GetAccountData('account') creator: Account) {
        return this.organizationService.create(data, creator);
    }

    /** `DELETE /organization/:organizationID`: deactivates the organization. organization:admin of it, or a platform
     * admin or agent. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(organizationManagerRoles, 'organizationID')
    @Delete(':organizationID')
    organizationDeleteOne(@Param('organizationID') organizationID: string) {
        return this.organizationService.delete(organizationID);
    }

    /** `GET /organization`: every active organization for a platform admin or agent; anyone else sees only the ones
     * they belong to. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard)
    @Get()
    organizationReadAll(@GetAccountData('account') account: Account) {
        return this.organizationService.readAll(account);
    }

    /** `GET /organization/:organizationID/member`: the organization's members and their roles. organization:admin of
     * it, or a platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ description: 'The members, ordered by name.', schema: { items: memberSchema, type: 'array' } })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(organizationManagerRoles, 'organizationID')
    @Get(':organizationID/member')
    organizationReadMembers(@Param('organizationID') organizationID: string) {
        return this.organizationService.readMembers(organizationID);
    }

    /** `GET /organization/:organizationID`: one organization. Any role, but an organization role must belong to it;
     * platform roles reach every one. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole), 'organizationID')
    @Get(':organizationID')
    organizationReadOne(@Param('organizationID') organizationID: string) {
        return this.organizationService.readOne(organizationID);
    }

    /** `DELETE /organization/:organizationID/member/:accountID`: removes a member, including an organization admin
     * removing themselves, but never the organization's last admin. The removal is recorded in the audit history. organization:admin of it, or a platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ description: 'The member is removed.' })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(organizationManagerRoles, 'organizationID')
    @Delete(':organizationID/member/:accountID')
    organizationRemoveMember(
        @Param('organizationID') organizationID: string,
        @Param('accountID') accountID: string,
        @GetAccountData('account') account: Account
    ) {
        return this.organizationService.removeMember(organizationID, accountID, account);
    }

    /** `PATCH /organization/:organizationID`: updates the organization's name. organization:admin of it, or a platform
     * admin or agent. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(organizationManagerRoles, 'organizationID')
    @Patch(':organizationID')
    organizationUpdateOne(@Param('organizationID') organizationID: string, @Body() data: OrganizationUpdateDTO) {
        return this.organizationService.update(organizationID, data);
    }

    /** `POST /organization/:organizationID/logo`: uploads the organization's logo, as the `file` field, replacing any
     * earlier one. PNG, JPEG or WebP up to 2 MB; the size cap applies while the upload is still arriving, so a larger
     * file is refused before it's held in memory. organization:admin of it, or a platform admin or agent. */
    @ApiBody({
        schema: {
            properties: {
                file: {
                    description: `The logo: ${AssetsService.logoRules.allowedContentTypes.join(', ')}, up to ${AssetsService.logoRules.maxBytes / (1024 * 1024)} MB.`,
                    format: 'binary',
                    type: 'string'
                }
            },
            required: ['file'],
            type: 'object'
        }
    })
    @ApiConsumes('multipart/form-data')
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(organizationManagerRoles, 'organizationID')
    @Post(':organizationID/logo')
    @UseInterceptors(FileInterceptor('file', { limits: { fileSize: AssetsService.logoRules.maxBytes } }))
    organizationUploadLogo(
        @Param('organizationID') organizationID: string,
        @UploadedFile() file: Express.Multer.File,
        @GetAccountData('account') account: Account
    ) {
        return this.organizationService.uploadLogo(organizationID, file, account);
    }
}
