// NPM Modules
import { OmitType, PartialType } from '@nestjs/swagger';

// Custom Modules
import TicketTag from 'src/database/ticket-tag.entity';

/** Every editable Ticket tag field optional, matching this codebase's PATCH convention. `id` is never accepted, so a
 * body can't redirect the update to another ticket tag, and the dates are set by the database, so they aren't accepted
 * or documented here. Changing `slug` doesn't rewrite ticket history, which keeps the slug the ticket tag had at the
 * time. */
export default class TicketTagUpdateDTO extends PartialType(OmitType(TicketTag, ['createdOn', 'id', 'updatedOn'])) {}
