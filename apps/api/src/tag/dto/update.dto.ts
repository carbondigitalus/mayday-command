// NPM Modules
import { OmitType, PartialType } from '@nestjs/swagger';

// Custom Modules
import Tag from 'src/database/tag.entity';

/** Every editable Tag field optional, matching this codebase's PATCH convention. `id` is never accepted, so a body
 * can't redirect the update to another tag, and the dates are set by the database, so they aren't accepted or
 * documented here. Changing `slug` doesn't rewrite ticket history, which keeps the slug the tag had at the time. */
export default class TagUpdateDTO extends PartialType(OmitType(Tag, ['createdOn', 'id', 'updatedOn'])) {}
