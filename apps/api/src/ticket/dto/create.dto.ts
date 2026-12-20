// NPM Modules
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

// Shared Modules
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

/** The body of `POST /ticket`, sent as multipart form data so the first message can carry attachments in the `files`
 * field. `requesterID`, `assignedAccountID` and `ticketTagIDList` are for platform staff only; a customer's are
 * dropped. */
export default class TicketCreateDTO {
    /** Short summary of the request. */
    @IsString()
    @IsNotEmpty()
    subject: string;

    /** The first message's text. */
    @IsString()
    @IsNotEmpty()
    body: string;

    /** The organization the ticket belongs to. A customer must belong to it. */
    @IsUUID()
    @IsNotEmpty()
    organizationID: string;

    /** What kind of request it is. General when left out. */
    @IsOptional()
    @IsEnum(TicketType)
    type?: TicketType;

    /** An active team to send the ticket to. */
    @IsOptional()
    @IsUUID()
    teamID?: string;

    /** Staff only, and required for staff: who the ticket is for, either someone in the organization or the staff
     * member themselves. A customer is always their own requester. */
    @IsOptional()
    @IsUUID()
    requesterID?: string;

    /** How urgent it is. Normal when left out. */
    @IsOptional()
    @IsEnum(TicketPriority)
    priority?: TicketPriority;

    /** Staff only: the platform admin or agent to assign, who must belong to the team when one is set. */
    @IsOptional()
    @IsUUID()
    assignedAccountID?: string;

    /** Staff only: ticket tags to start the ticket with, as a repeated `ticketTagIDList` form field. Form data sends a
     * single value as text and several as a list, so both are accepted. */
    @ApiPropertyOptional({
        oneOf: [
            { format: 'uuid', type: 'string' },
            { items: { format: 'uuid', type: 'string' }, type: 'array' }
        ]
    })
    @IsOptional()
    @IsUUID('all', { each: true })
    ticketTagIDList?: string | string[];
}
