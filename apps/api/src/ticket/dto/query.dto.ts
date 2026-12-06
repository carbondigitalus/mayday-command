// NPM Modules
import { IsEnum, IsNumberString, IsOptional, IsString, IsUUID } from 'class-validator';

// Shared Modules
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

/** The query string of `GET /ticket`. Every filter is optional and they combine. */
export default class TicketQueryDTO {
    /** `unassigned`, `mine`, or a platform admin's or agent's account ID. */
    @IsOptional()
    @IsString()
    assignee?: string;

    /** Tickets sent to this department. */
    @IsOptional()
    @IsUUID()
    departmentID?: string;

    /** Page size, 25 by default and 100 at most. */
    @IsOptional()
    @IsNumberString()
    limit?: string;

    /** Tickets in this organization. */
    @IsOptional()
    @IsUUID()
    organizationID?: string;

    /** Page number, starting at 1. */
    @IsOptional()
    @IsNumberString()
    page?: string;

    /** Tickets with this priority. */
    @IsOptional()
    @IsEnum(TicketPriority)
    priority?: TicketPriority;

    /** Tickets requested by this account. */
    @IsOptional()
    @IsUUID()
    requesterID?: string;

    /** Text in the subject, or a ticket number with or without a leading `#`. */
    @IsOptional()
    @IsString()
    search?: string;

    /** Tickets in this status. */
    @IsOptional()
    @IsEnum(TicketStatus)
    status?: TicketStatus;

    /** Staff only: tickets with this tag. Ignored for customers, who never see tags. */
    @IsOptional()
    @IsUUID()
    tagID?: string;

    /** Tickets of this type. */
    @IsOptional()
    @IsEnum(TicketType)
    type?: TicketType;
}
