// NPM Modules
import { PartialType, PickType } from '@nestjs/mapped-types';
import { IsArray, IsOptional, IsUUID } from 'class-validator';

// Custom Modules
import Ticket from 'src/database/ticket.entity';

/** The body of `PATCH /ticket/:ticketID`. Customers may change `priority`, and `status` to close or reopen; anything
 * else they send is dropped. For `departmentID` and `assignedAccountID`, leaving the field out changes nothing and `null` clears it. */
export default class TicketUpdateDTO extends PartialType(PickType(Ticket, ['priority', 'status', 'type'])) {
    /** An active department to send the ticket to, or `null` to clear it. */
    @IsOptional()
    @IsUUID()
    departmentID?: string | null;

    /** The platform admin or agent to assign, or `null` to unassign. Must belong to the ticket's department when it
     * has one. */
    @IsOptional()
    @IsUUID()
    assignedAccountID?: string | null;

    /** The ticket's complete set of tags. Tags not listed are removed; an empty list removes them all. */
    @IsOptional()
    @IsArray()
    @IsUUID('all', { each: true })
    tagIDList?: string[];
}
