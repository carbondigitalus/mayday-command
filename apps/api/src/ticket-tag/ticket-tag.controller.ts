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
import { ApiCookieAuth, ApiOkResponse, ApiTags, getSchemaPath, SchemaObject } from '@nestjs/swagger';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';

// Custom Modules
import TicketTagCreateDTO from './dto/create.dto';
import TicketTagUpdateDTO from './dto/update.dto';
import TicketTagService from './ticket-tag.service';
import TicketTag from 'src/database/ticket-tag.entity';
import successSchema from 'src/utils/constants/success-schema';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** A ticket tag with how many tickets have it. */
const ticketTagWithCountSchema: SchemaObject = {
    allOf: [{ $ref: getSchemaPath(TicketTag) }],
    properties: { ticketCount: { type: 'integer' } },
    required: ['ticketCount']
};

/** Route /ticket-tag */
@ApiTags('TicketTag')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('ticket-tag')
export default class TicketTagController {
    constructor(private ticketTagService: TicketTagService) {}

    /** `POST /ticket-tag`: creates a ticket tag. Platform admin or agent. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Post()
    ticketTagCreateOne(@Body() data: TicketTagCreateDTO) {
        return this.ticketTagService.create(data);
    }

    /** `DELETE /ticket-tag/:ticketTagID`: deletes the ticket tag and removes it from every ticket. Platform admin or
     * agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ description: 'The ticket tag is deleted.', schema: successSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Delete(':ticketTagID')
    ticketTagDeleteOne(@Param('ticketTagID', ParseUUIDPipe) ticketTagID: string) {
        return this.ticketTagService.delete(ticketTagID);
    }

    /** `GET /ticket-tag`: every ticket tag, ordered by label, each with its `ticketCount`. Platform admin or agent;
     * customers never see ticket tags. */
    @ApiCookieAuth()
    @ApiOkResponse({ schema: { items: ticketTagWithCountSchema, type: 'array' } })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get()
    ticketTagReadAll() {
        return this.ticketTagService.readAll();
    }

    /** `GET /ticket-tag/:ticketTagID`: one ticket tag with its `ticketCount`. Platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ schema: ticketTagWithCountSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get(':ticketTagID')
    ticketTagReadOne(@Param('ticketTagID', ParseUUIDPipe) ticketTagID: string) {
        return this.ticketTagService.readOne(ticketTagID);
    }

    /** `PATCH /ticket-tag/:ticketTagID`: updates the ticket tag's slug or label. Platform admin or agent. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Patch(':ticketTagID')
    ticketTagUpdateOne(@Param('ticketTagID', ParseUUIDPipe) ticketTagID: string, @Body() data: TicketTagUpdateDTO) {
        return this.ticketTagService.update(ticketTagID, data);
    }
}
