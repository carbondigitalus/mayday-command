// NPM Modules
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsNumberString, IsOptional, IsString, IsUUID } from 'class-validator';

// Shared Modules
import { activeStatusFilter } from '@mayday-command/utils/constants/ticket.constants';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

/** Every value the `status` filter accepts: a ticket status, or `active`. */
const statusFilterValues = [...Object.values(TicketStatus), activeStatusFilter];

/** The query string of `GET /ticket`. Every filter is optional and they combine. */
export default class TicketQueryDTO {
    /** `unassigned`, `mine`, or a platform admin's or agent's account ID. */
    @IsOptional()
    @IsString()
    assignee?: string;

    /** A team ID, or `mine` for every team the signed-in account belongs to. */
    @IsOptional()
    @IsString()
    teamID?: string;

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

    /** Tickets in this status, or `active` for every status but Closed and Locked. */
    @ApiPropertyOptional({ enum: statusFilterValues })
    @IsIn(statusFilterValues)
    @IsOptional()
    status?: TicketStatus | typeof activeStatusFilter;

    /** Staff only: tickets with this ticket tag. Ignored for customers, who never see ticket tags. */
    @IsOptional()
    @IsUUID()
    ticketTagID?: string;

    /** Tickets of this type. */
    @IsOptional()
    @IsEnum(TicketType)
    type?: TicketType;
}
