// NPM Modules
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';

// Custom Modules
import TicketExportScope from 'src/utils/enums/TicketExportScope.enum';

/** The metadata of `ticket.export.completed`. Every field an event may carry is declared here, and nothing else is
 * stored, so no ticket content, search term, filter value, file name or exported file can end up in the history. */
export default class TicketExportCompletedMetadata {
    /** How much of the organization's tickets the export covered. */
    @IsEnum(TicketExportScope)
    scope: TicketExportScope;

    /** How many tickets the export held. */
    @IsInt()
    @IsOptional()
    @Min(0)
    ticketCount?: number;
}
