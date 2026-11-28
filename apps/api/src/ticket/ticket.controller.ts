// NPM Modules
import {
    Body,
    ClassSerializerInterceptor,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    UploadedFiles,
    UseGuards,
    UseInterceptors
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import TicketService from './ticket.service';
import TicketCreateDTO from './dto/create.dto';
import TicketMessageDTO from './dto/message.dto';
import TicketQueryDTO from './dto/query.dto';
import TicketUpdateDTO from './dto/update.dto';
import AssetsService from 'src/assets/assets.service';
import Account from 'src/database/account.entity';
import GetAccountData from 'src/utils/decorators/GetAccountData.decorator';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** Multer settings for the attachment routes: up to five files in the `files` field, each refused once it passes
 * 5 MB, while it's still arriving and before it's held in memory. */
const attachmentUpload = FilesInterceptor('files', AssetsService.attachmentMaxCount, {
    limits: { fileSize: AssetsService.attachmentRules.maxBytes, files: AssetsService.attachmentMaxCount }
});

/** Route /ticket */
@UseInterceptors(ClassSerializerInterceptor)
@Controller('ticket')
export default class TicketController {
    constructor(private ticketService: TicketService) {}

    /** `POST /ticket/message/:ticketID`: adds a reply, as multipart form data with up to five attachments in `files`.
     * Staff can make it an internal note. A customer's reply reopens a pending, resolved or closed ticket. Any role
     * that can see the ticket. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Post('message/:ticketID')
    @UseInterceptors(attachmentUpload)
    ticketAddMessage(
        @Param('ticketID', ParseUUIDPipe) ticketID: string,
        @Body() data: TicketMessageDTO,
        @UploadedFiles() files: Express.Multer.File[],
        @GetAccountData('account') account: Account
    ) {
        return this.ticketService.addMessage(ticketID, data, files, account);
    }

    /** `POST /ticket`: creates a ticket with its first message, as multipart form data with up to five attachments in
     * `files`. A customer creates it for one of their organizations; staff create it for any organization on a
     * customer's behalf. Any role. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Post()
    @UseInterceptors(attachmentUpload)
    ticketCreateOne(
        @Body() data: TicketCreateDTO,
        @UploadedFiles() files: Express.Multer.File[],
        @GetAccountData('account') account: Account
    ) {
        return this.ticketService.create(data, files, account);
    }

    /** `GET /ticket`: one page of the tickets the account may see, most recently active first, with filters. Any
     * role; organization members see only their own tickets. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Get()
    ticketReadAll(@Query() query: TicketQueryDTO, @GetAccountData('account') account: Account) {
        return this.ticketService.readAll(query, account);
    }

    /** `GET /ticket/:ticketID`: one ticket with its messages and events. Any role that can see the ticket; customers
     * don't see internal notes or tags. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Get(':ticketID')
    ticketReadOne(@Param('ticketID', ParseUUIDPipe) ticketID: string, @GetAccountData('account') account: Account) {
        return this.ticketService.readOne(ticketID, account);
    }

    /** `PATCH /ticket/:ticketID`: changes the status, priority, type, department, assignee or tags. Staff change
     * anything; customers can only close or reopen. Any role that can see the ticket. */
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(Object.values(AccountRole))
    @Patch(':ticketID')
    ticketUpdateOne(
        @Param('ticketID', ParseUUIDPipe) ticketID: string,
        @Body() data: TicketUpdateDTO,
        @GetAccountData('account') account: Account
    ) {
        return this.ticketService.update(ticketID, data, account);
    }
}
