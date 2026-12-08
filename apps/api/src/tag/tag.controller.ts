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
import TagService from './tag.service';
import TagCreateDTO from './dto/create.dto';
import TagUpdateDTO from './dto/update.dto';
import Tag from 'src/database/tag.entity';
import successSchema from 'src/utils/constants/success-schema';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** A tag with how many tickets have it. */
const tagWithCountSchema: SchemaObject = {
    allOf: [{ $ref: getSchemaPath(Tag) }],
    properties: { ticketCount: { type: 'integer' } },
    required: ['ticketCount']
};

/** Route /tag */
@ApiTags('Tag')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('tag')
export default class TagController {
    constructor(private tagService: TagService) {}

    /** `POST /tag`: creates a tag. Platform admin or agent. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Post()
    tagCreateOne(@Body() data: TagCreateDTO) {
        return this.tagService.create(data);
    }

    /** `DELETE /tag/:tagID`: deletes the tag and removes it from every ticket. Platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ description: 'The tag is deleted.', schema: successSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Delete(':tagID')
    tagDeleteOne(@Param('tagID', ParseUUIDPipe) tagID: string) {
        return this.tagService.delete(tagID);
    }

    /** `GET /tag`: every tag, ordered by label, each with its `ticketCount`. Platform admin or agent; customers never
     * see tags. */
    @ApiCookieAuth()
    @ApiOkResponse({ schema: { items: tagWithCountSchema, type: 'array' } })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get()
    tagReadAll() {
        return this.tagService.readAll();
    }

    /** `GET /tag/:tagID`: one tag with its `ticketCount`. Platform admin or agent. */
    @ApiCookieAuth()
    @ApiOkResponse({ schema: tagWithCountSchema })
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Get(':tagID')
    tagReadOne(@Param('tagID', ParseUUIDPipe) tagID: string) {
        return this.tagService.readOne(tagID);
    }

    /** `PATCH /tag/:tagID`: updates the tag's slug or label. Platform admin or agent. */
    @ApiCookieAuth()
    @UseGuards(JWTAccessTokenGuard, RolesGuard)
    @RequiresRole(platformRoles)
    @Patch(':tagID')
    tagUpdateOne(@Param('tagID', ParseUUIDPipe) tagID: string, @Body() data: TagUpdateDTO) {
        return this.tagService.update(tagID, data);
    }
}
