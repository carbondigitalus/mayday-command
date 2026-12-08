// NPM Modules
import {
    Body,
    ClassSerializerInterceptor,
    Controller,
    Get,
    Param,
    Post,
    UseGuards,
    UseInterceptors
} from '@nestjs/common';
import {
    ApiCookieAuth,
    ApiCreatedResponse,
    ApiExtraModels,
    ApiOkResponse,
    ApiTags,
    getSchemaPath,
    SchemaObject
} from '@nestjs/swagger';

// Shared Modules
import { organizationManagerRoles, staffAccessRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import InvitationStatus from '@mayday-command/utils/enums/InvitationStatus.enum';

// Custom Modules
import InvitationService from './invitation.service';
import InvitationCreateDTO from './dto/create.dto';
import InvitationTokenDTO from './dto/token.dto';
import Account from 'src/database/account.entity';
import Invitation from 'src/database/invitation.entity';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** What accepting, declining or revoking an invitation answers: the status it now has. */
const statusSchema = (status: InvitationStatus): SchemaObject => ({
    properties: { status: { enum: [status], type: 'string' } },
    required: ['status'],
    type: 'object'
});

/** What creating an invitation answers: the new invitation. */
const createdInvitationSchema: SchemaObject = {
    properties: { invitation: { $ref: getSchemaPath(Invitation) } },
    required: ['invitation'],
    type: 'object'
};

/** The fields of an invitation that the pending-invitation lists return. */
const invitationSummarySchema: SchemaObject = {
    properties: {
        createdOn: { format: 'date-time', type: 'string' },
        expiresAt: { format: 'date-time', type: 'string' },
        id: { format: 'uuid', type: 'string' },
        invitedBy: {
            properties: {
                firstName: { type: 'string' },
                id: { format: 'uuid', type: 'string' },
                lastName: { type: 'string' }
            },
            required: ['firstName', 'id', 'lastName'],
            type: 'object'
        },
        invitedEmail: { format: 'email', type: 'string' },
        organization: {
            nullable: true,
            properties: { id: { format: 'uuid', type: 'string' }, name: { type: 'string' } },
            required: ['id', 'name'],
            type: 'object'
        },
        role: { enum: Object.values(AccountRole), type: 'string' },
        status: { enum: Object.values(InvitationStatus), type: 'string' }
    },
    required: ['createdOn', 'expiresAt', 'id', 'invitedBy', 'invitedEmail', 'organization', 'role', 'status'],
    type: 'object'
};

/** Route /invitation */
@ApiExtraModels(Invitation)
@ApiTags('Invitation')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('invitation')
export default class InvitationController {
    constructor(private invitationService: InvitationService) {}

    /** `POST /invitation/accept`: accepts an invitation by its emailed token, for the signed-in account it was sent
     * to. Works for new and existing accounts alike. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The invitation is accepted.', schema: statusSchema(InvitationStatus.Accepted) })
    @UseGuards(JWTAccessTokenGuard)
    @Post('accept')
    invitationAccept(@Body() data: InvitationTokenDTO, @GetAccountData('account') account: Account) {
        return this.invitationService.accept(data.invitationToken, account.id);
    }

    /** `POST /invitation/:invitationID/accept`: accepts an invitation by ID from the in-app Invites tab, where the
     * client has no emailed token. Only for the signed-in account it was sent to. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The invitation is accepted.', schema: statusSchema(InvitationStatus.Accepted) })
    @UseGuards(JWTAccessTokenGuard)
    @Post(':invitationID/accept')
    invitationAcceptByID(@Param('invitationID') invitationID: string, @GetAccountData('account') account: Account) {
        return this.invitationService.acceptInviteByID(invitationID, account.id);
    }

    /** `POST /invitation/organization/:organizationID`: invites someone into the organization. organization:admin of
     * it, or a platform admin or agent, which is how staff invite a new organization's first admin. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The invitation is created and emailed.', schema: createdInvitationSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(organizationManagerRoles, 'organizationID')
    @Post('organization/:organizationID')
    invitationCreateOrganizationScoped(
        @Param('organizationID') organizationID: string,
        @Body() data: InvitationCreateDTO,
        @GetAccountData('account') invitedBy: Account
    ) {
        return this.invitationService.create(invitedBy.id, data, organizationID);
    }

    /** `POST /invitation`: invites someone to a platform role, with no organization. platform:admin only. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The invitation is created and emailed.', schema: createdInvitationSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(staffAccessRoles)
    @Post()
    invitationCreatePlatform(@Body() data: InvitationCreateDTO, @GetAccountData('account') invitedBy: Account) {
        return this.invitationService.create(invitedBy.id, data);
    }

    /** `POST /invitation/decline`: declines an invitation by its emailed token. No sign-in needed: the invitee may not
     * have an account, and holding the token is the authorization. */
    @ApiCreatedResponse({ description: 'The invitation is declined.', schema: statusSchema(InvitationStatus.Declined) })
    @Post('decline')
    invitationDecline(@Body() data: InvitationTokenDTO) {
        return this.invitationService.decline(data.invitationToken);
    }

    /** `POST /invitation/:invitationID/decline`: declines an invitation by ID from the in-app Invites tab. Only for
     * the signed-in account it was sent to. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The invitation is declined.', schema: statusSchema(InvitationStatus.Declined) })
    @UseGuards(JWTAccessTokenGuard)
    @Post(':invitationID/decline')
    invitationDeclineByID(@Param('invitationID') invitationID: string, @GetAccountData('account') account: Account) {
        return this.invitationService.declineInviteByID(invitationID, account.id);
    }

    /** `POST /invitation/preview`: the public details of an invitation, shown before the invitee accepts or declines.
     * No sign-in needed. The token comes in the body, not the URL, so request logs can't record it. */
    @ApiCreatedResponse({
        description: 'Who invited them, to what, and for which email.',
        schema: {
            properties: {
                invitedEmail: { format: 'email', type: 'string' },
                inviterFirstName: { type: 'string' },
                inviterLastName: { type: 'string' },
                organizationName: { nullable: true, type: 'string' },
                role: { enum: Object.values(AccountRole), type: 'string' }
            },
            required: ['invitedEmail', 'inviterFirstName', 'inviterLastName', 'role'],
            type: 'object'
        }
    })
    @Post('preview')
    invitationPreview(@Body() data: InvitationTokenDTO) {
        return this.invitationService.preview(data.invitationToken);
    }

    /** `GET /invitation/account`: the signed-in account's own pending invitations, for the in-app Invites tab. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'Pending, unexpired invitations.',
        schema: { items: invitationSummarySchema, type: 'array' }
    })
    @UseGuards(JWTAccessTokenGuard)
    @Get('account')
    invitationReadAccountAll(@GetAccountData('account') account: Account) {
        return this.invitationService.readAccountAll(account);
    }

    /** `GET /invitation/organization/:organizationID`: the organization's pending invitations. organization:admin of
     * it, or a platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'Pending, unexpired invitations.',
        schema: { items: invitationSummarySchema, type: 'array' }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(organizationManagerRoles, 'organizationID')
    @Get('organization/:organizationID')
    invitationReadOrganizationAll(@Param('organizationID') organizationID: string) {
        return this.invitationService.readOrganizationAll(organizationID);
    }

    /** `POST /invitation/:invitationID/revoke`: cancels a pending invitation. A platform admin or agent, or
     * organization:admin of the invitation's organization; checked inside `InvitationService.revoke`, since it depends
     * on the invitation's organization rather than a route param. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The invitation is revoked.', schema: statusSchema(InvitationStatus.Revoked) })
    @UseGuards(JWTAccessTokenGuard)
    @Post(':invitationID/revoke')
    invitationRevokeOne(@Param('invitationID') invitationID: string, @GetAccountData('account') account: Account) {
        return this.invitationService.revoke(invitationID, account.id);
    }
}
