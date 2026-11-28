// NPM Modules
import { IsBooleanString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/** The body of `POST /ticket/message/:ticketID`, sent as multipart form data so the reply can carry attachments in the
 * `files` field. */
export default class TicketMessageDTO {
    /** The reply's text. */
    @IsString()
    @IsNotEmpty()
    body: string;

    /** Staff only: `'true'` makes the reply an internal note that customers never see. Form fields arrive as text, so
     * this is a string. */
    @IsOptional()
    @IsBooleanString()
    isInternal?: string;
}
