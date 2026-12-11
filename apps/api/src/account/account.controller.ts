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
    Query,
    Res,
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
import { Response as ExpressResponse } from 'express';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AccountService from './account.service';
import AccountLoginDTO from './dto/login.dto';
import AccountPasswordChangeDTO from './dto/password-change.dto';
import AccountPasswordForgotDTO from './dto/password-forgot.dto';
import AccountPasswordResetDTO from './dto/password-reset.dto';
import AccountRegisterDTO from './dto/register.dto';
import AccountRoleChangeDTO from './dto/role-change.dto';
import AccountUpdateDTO from './dto/update.dto';
import Account from 'src/database/account.entity';
import mfaChallengeSchema from 'src/utils/constants/mfa-challenge-schema';
import sessionSchema from 'src/utils/constants/session-schema';
import AllowUnverifiedEmail from 'src/utils/decorators/AllowUnverifiedEmail.decorator';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import StrictThrottle from 'src/utils/decorators/StrictThrottle.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** A login that either sets the session cookie or, when a second factor is due, answers with a challenge instead. */
const sessionOrChallengeSchema: SchemaObject = { oneOf: [sessionSchema, mfaChallengeSchema] };

/** The fields of an account that the admin search returns. */
const accountSummarySchema: SchemaObject = {
    properties: {
        email: { format: 'email', type: 'string' },
        firstName: { type: 'string' },
        id: { format: 'uuid', type: 'string' },
        isActive: { type: 'boolean' },
        lastName: { type: 'string' },
        role: { enum: Object.values(AccountRole), nullable: true, type: 'string' }
    },
    required: ['email', 'firstName', 'id', 'isActive', 'lastName', 'role'],
    type: 'object'
};

/** Route /account */
@ApiTags('Account')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('account')
export default class AccountController {
    constructor(private accountService: AccountService) {}

    /** `GET /account`: the ID of every account. platform:admin or platform:agent only. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'The ID of every account.',
        schema: {
            items: { properties: { id: { format: 'uuid', type: 'string' } }, required: ['id'], type: 'object' },
            type: 'array'
        }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])
    @Get('/')
    accountReadAll() {
        return this.accountService.readAll();
    }

    /** `POST /account`: the signed-in account. Allowed before the email is verified, so onboarding can read it. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard)
    @AllowUnverifiedEmail()
    @Post('/')
    accountRetrieve(@GetAccountData('account') requester: Account) {
        return this.accountService.get(requester);
    }

    /** `POST /account/activate`: activates the signed-in account. platform:admin or platform:agent only, until
     * customer self-service activation lands with the admin settings table. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])
    @Post('activate')
    accountActivate(@GetAccountData('account') account: Account) {
        return this.accountService.activate(account, account.id);
    }

    /** `DELETE /account/deactivate`: deactivates the signed-in account. platform:admin or platform:agent only, until
     * customer self-service deactivation lands with the admin settings table. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])
    @Delete('deactivate')
    accountDeactivate(@GetAccountData('account') account: Account) {
        return this.accountService.deactivate(account, account.id);
    }

    /** `GET /account/admin`: a page of accounts with their roles, searched by email, first or last name and filtered
     * by `isActive`. `isPlatformStaff=true` keeps only platform admins and agents. platform:admin only. `GET /account/admin/:accountID` adds the organizations an account belongs
     * to. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'One page of accounts, with how many match in all.',
        schema: {
            properties: {
                data: { items: accountSummarySchema, type: 'array' },
                limit: { type: 'integer' },
                page: { type: 'integer' },
                total: { type: 'integer' }
            },
            required: ['data', 'limit', 'page', 'total'],
            type: 'object'
        }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Get('admin')
    accountAdminSearch(
        @Query('isActive') isActive?: string,
        @Query('isPlatformStaff') isPlatformStaff?: string,
        @Query('limit') limit?: string,
        @Query('page') page?: string,
        @Query('search') search?: string
    ) {
        return this.accountService.adminSearch({ isActive, isPlatformStaff, limit, page, search });
    }

    /** `GET /account/admin/:accountID`: one account by ID. platform:admin only. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Get('admin/:accountID')
    accountAdminReadOne(@Param('accountID') accountID: string) {
        return this.accountService.adminFindOne(accountID);
    }

    /** `PATCH /account/admin/:accountID/activate`: activates any account. platform:admin only. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Patch('admin/:accountID/activate')
    accountAdminActivate(@Param('accountID') accountID: string, @GetAccountData('account') admin: Account) {
        return this.accountService.activate({ id: accountID }, admin.id);
    }

    /** `PATCH /account/admin/:accountID/deactivate`: deactivates any account. platform:admin only. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Patch('admin/:accountID/deactivate')
    accountAdminDeactivate(@Param('accountID') accountID: string, @GetAccountData('account') admin: Account) {
        return this.accountService.deactivate({ id: accountID }, admin.id);
    }

    /** `PATCH /account/admin/:accountID/role`: sets or removes an account's platform role. platform:admin only. The
     * last platform admin can't be changed. An account that stops being platform staff leaves its departments and
     * active tickets. */
    @ApiCookieAuth()
    @ApiOkResponse({
        description: "The account's ID and its new platform role.",
        schema: {
            properties: {
                id: { format: 'uuid', type: 'string' },
                role: { enum: [...platformRoles, null], nullable: true, type: 'string' }
            },
            required: ['id', 'role'],
            type: 'object'
        }
    })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Patch('admin/:accountID/role')
    accountAdminChangeRole(
        @Param('accountID') accountID: string,
        @Body() data: AccountRoleChangeDTO,
        @GetAccountData('account') admin: Account
    ) {
        return this.accountService.changeRole(accountID, data.role, admin);
    }

    /** `POST /account/login`: sets the session cookie, or returns a second-factor challenge when 2FA is due. */
    @ApiCreatedResponse({
        description: 'The session cookie is set, or a second-factor challenge is returned and no cookie is set.',
        schema: sessionOrChallengeSchema
    })
    @StrictThrottle()
    @Post('login')
    accountLogin(@Body() data: AccountLoginDTO, @Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.login(data, res);
    }

    /** `POST /account/logout`: clears the session cookie. Allowed before the email is verified. */
    @ApiCookieAuth()
    @ApiCreatedResponse({ description: 'The session cookie is cleared.', schema: sessionSchema })
    @UseGuards(JWTAccessTokenGuard)
    @AllowUnverifiedEmail()
    @Post('logout')
    accountLogout(@Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.logout(res);
    }

    /** `PATCH /account/password-change`: changes the signed-in account's password and reissues the session cookie. */
    @StrictThrottle()
    @ApiCookieAuth()
    @ApiOkResponse({
        description: 'The password is changed and the session cookie is reissued.',
        schema: sessionSchema
    })
    @UseGuards(JWTAccessTokenGuard)
    @Patch('password-change')
    accountPasswordChange(
        @GetAccountData('account') requester: Account,
        @Body() data: AccountPasswordChangeDTO,
        @Res({ passthrough: true }) res: ExpressResponse
    ) {
        return this.accountService.passwordChange(requester.id, data, res);
    }

    /** `POST /account/password-forgot`: emails a password reset link. Answers the same whether or not the email
     * exists. */
    @ApiCreatedResponse({
        description: 'The same answer whether or not the email belongs to an account.',
        schema: { properties: { message: { type: 'string' } }, required: ['message'], type: 'object' }
    })
    @StrictThrottle()
    @Post('password-forgot')
    accountPasswordForgot(@Body() data: AccountPasswordForgotDTO) {
        return this.accountService.passwordForgot(data);
    }

    /** `PATCH /account/password-reset`: sets a new password from the emailed reset token and signs the account in. */
    @ApiOkResponse({
        description: 'The password is set and the session cookie is set, or a second-factor challenge is returned.',
        schema: sessionOrChallengeSchema
    })
    @StrictThrottle()
    @Patch('password-reset')
    accountPasswordReset(@Body() data: AccountPasswordResetDTO, @Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.passwordReset(data, res);
    }

    /** `POST /account/register`: creates an account and starts email verification. */
    @ApiCreatedResponse({
        description: 'The new account, and the token that identifies its email verification.',
        schema: {
            properties: {
                account: { $ref: getSchemaPath(Account) },
                emailVerificationToken: { type: 'string' }
            },
            required: ['account', 'emailVerificationToken'],
            type: 'object'
        }
    })
    @StrictThrottle()
    @Post('register')
    accountRegister(@Body() data: AccountRegisterDTO) {
        return this.accountService.register(data);
    }

    /** `GET /account/setup-admin`: whether the install still needs its first admin. Public, so the portal can decide
     * whether to show first-run setup before anyone has signed in. */
    @ApiOkResponse({
        schema: { properties: { setupRequired: { type: 'boolean' } }, required: ['setupRequired'], type: 'object' }
    })
    @Get('setup-admin')
    accountSetupAdminStatus() {
        return this.accountService.isSetupAdminRequired();
    }

    /** `POST /account/setup-admin`: creates the install's first account as platform:admin and signs it in. Refused
     * with 409 once an admin exists. */
    @ApiCreatedResponse({
        description: 'The admin is signed in, and the token identifies its email verification.',
        schema: {
            properties: { emailVerificationToken: { type: 'string' }, status: { enum: ['success'], type: 'string' } },
            required: ['emailVerificationToken', 'status'],
            type: 'object'
        }
    })
    @StrictThrottle()
    @Post('setup-admin')
    accountSetupAdmin(@Body() data: AccountRegisterDTO, @Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.setupAdmin(data, res);
    }

    /** `PATCH /account/update`: updates the signed-in account's first and last name. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard)
    @Patch('update')
    accountUpdateSettings(@GetAccountData('account') requester: Account, @Body() data: AccountUpdateDTO) {
        return this.accountService.updateAccount(data, requester.id);
    }
}
