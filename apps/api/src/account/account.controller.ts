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
import { Response as ExpressResponse } from 'express';

// Shared Modules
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
import AllowUnverifiedEmail from 'src/utils/decorators/AllowUnverifiedEmail.decorator';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import StrictThrottle from 'src/utils/decorators/StrictThrottle.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** Route /account */
@UseInterceptors(ClassSerializerInterceptor)
@Controller('account')
export default class AccountController {
    constructor(private accountService: AccountService) {}

    /** `GET /account`: the ID of every account. platform:admin or platform:agent only. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])
    @Get('/')
    accountReadAll() {
        return this.accountService.readAll();
    }

    /** `POST /account`: the signed-in account. Allowed before the email is verified, so onboarding can read it. */
    @UseGuards(JWTAccessTokenGuard)
    @AllowUnverifiedEmail()
    @Post('/')
    accountRetrieve(@GetAccountData('account') requester: Account) {
        return this.accountService.get(requester);
    }

    /** `POST /account/activate`: activates the signed-in account. platform:admin or platform:agent only, until
     * customer self-service activation lands with the admin settings table. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])
    @Post('activate')
    accountActivate(@GetAccountData('account') account: Account) {
        return this.accountService.activate(account, account.id);
    }

    /** `DELETE /account/deactivate`: deactivates the signed-in account. platform:admin or platform:agent only, until
     * customer self-service deactivation lands with the admin settings table. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])
    @Delete('deactivate')
    accountDeactivate(@GetAccountData('account') account: Account) {
        return this.accountService.deactivate(account, account.id);
    }

    /** `GET /account/admin`: a page of accounts with their roles, searched by email, first or last name and filtered
     * by `isActive`. `isPlatformStaff=true` keeps only platform admins and agents. platform:admin only. `GET /account/admin/:accountID` adds the organizations an account belongs
     * to. */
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
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Get('admin/:accountID')
    accountAdminReadOne(@Param('accountID') accountID: string) {
        return this.accountService.adminFindOne(accountID);
    }

    /** `PATCH /account/admin/:accountID/activate`: activates any account. platform:admin only. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Patch('admin/:accountID/activate')
    accountAdminActivate(@Param('accountID') accountID: string, @GetAccountData('account') admin: Account) {
        return this.accountService.activate({ id: accountID }, admin.id);
    }

    /** `PATCH /account/admin/:accountID/deactivate`: deactivates any account. platform:admin only. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(AccountRole.PlatformAdmin)
    @Patch('admin/:accountID/deactivate')
    accountAdminDeactivate(@Param('accountID') accountID: string, @GetAccountData('account') admin: Account) {
        return this.accountService.deactivate({ id: accountID }, admin.id);
    }

    /** `PATCH /account/admin/:accountID/role`: sets an account's role. platform:admin only. The last platform admin
     * can't be changed to another role. An account that stops being platform staff leaves its departments and
     * active tickets. */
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
    @StrictThrottle()
    @Post('login')
    accountLogin(@Body() data: AccountLoginDTO, @Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.login(data, res);
    }

    /** `POST /account/logout`: clears the session cookie. Allowed before the email is verified. */
    @UseGuards(JWTAccessTokenGuard)
    @AllowUnverifiedEmail()
    @Post('logout')
    accountLogout(@Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.logout(res);
    }

    /** `PATCH /account/password-change`: changes the signed-in account's password and reissues the session cookie. */
    @StrictThrottle()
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
    @StrictThrottle()
    @Post('password-forgot')
    accountPasswordForgot(@Body() data: AccountPasswordForgotDTO) {
        return this.accountService.passwordForgot(data);
    }

    /** `PATCH /account/password-reset`: sets a new password from the emailed reset token and signs the account in. */
    @StrictThrottle()
    @Patch('password-reset')
    accountPasswordReset(@Body() data: AccountPasswordResetDTO, @Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.passwordReset(data, res);
    }

    /** `POST /account/register`: creates an account and starts email verification. */
    @StrictThrottle()
    @Post('register')
    accountRegister(@Body() data: AccountRegisterDTO) {
        return this.accountService.register(data);
    }

    /** `GET /account/setup-admin`: whether the install still needs its first admin. Public, so the portal can decide
     * whether to show first-run setup before anyone has signed in. */
    @Get('setup-admin')
    accountSetupAdminStatus() {
        return this.accountService.isSetupAdminRequired();
    }

    /** `POST /account/setup-admin`: creates the install's first account as platform:admin and signs it in. Refused
     * with 409 once an admin exists. */
    @StrictThrottle()
    @Post('setup-admin')
    accountSetupAdmin(@Body() data: AccountRegisterDTO, @Res({ passthrough: true }) res: ExpressResponse) {
        return this.accountService.setupAdmin(data, res);
    }

    /** `PATCH /account/update`: updates the signed-in account's first and last name. */
    @UseGuards(JWTAccessTokenGuard)
    @Patch('update')
    accountUpdateSettings(@GetAccountData('account') requester: Account, @Body() data: AccountUpdateDTO) {
        return this.accountService.updateAccount(data, requester.id);
    }
}
