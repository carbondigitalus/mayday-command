// NPM Modules
import { Controller, Get, Param, ParseUUIDPipe, Res, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiNotFoundResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response as ExpressResponse } from 'express';

// Custom Modules
import AssetsService from './assets.service';
import Account from 'src/database/account.entity';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';

/** Route /asset */
@ApiTags('Asset')
@Controller('asset')
export default class AssetsController {
    constructor(private assetsService: AssetsService) {}

    /** `GET /asset/:assetID`: redirects to a short-lived signed link for the file, when the signed-in account may see
     * it; otherwise 404. Works as an `<img>` or download URL. The redirect is marked not to be cached, since the signed
     * link it points to expires in minutes. The portal, on another origin, embeds this route in `<img>`, so it opts out of
     * the app-wide `same-origin` resource policy. */
    @ApiCookieAuth()
    @ApiNotFoundResponse({ description: 'The asset does not exist, or the account may not see it.' })
    @ApiResponse({
        description: 'Redirects to the signed link. The body is empty.',
        headers: {
            'Cache-Control': { description: 'Always `private, no-store`.', schema: { type: 'string' } },
            'Location': {
                description: 'The short-lived signed link to the file.',
                schema: { format: 'uri', type: 'string' }
            }
        },
        status: 302
    })
    @UseGuards(JWTAccessTokenGuard)
    @Get(':assetID')
    async assetReadOne(
        @Param('assetID', ParseUUIDPipe) assetID: string,
        @GetAccountData('account') account: Account,
        @Res() res: ExpressResponse
    ) {
        const url = await this.assetsService.getDownloadURL(assetID, account);

        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.redirect(302, url);
    }
}
