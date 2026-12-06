// Custom Modules
import Account from './Account.dto';
import Asset from './Asset.dto';

/** One reply on a ticket, as the API returns it. */
export default class TicketMessage {
    id?: string;
    author?: Pick<Account, 'firstName' | 'id' | 'lastName'>;
    body?: string;
    /** Whether this is an internal note. Only platform staff are sent these. */
    isInternal?: boolean;
    attachmentList?: Asset[];
    createdOn?: Date;
    updatedOn?: Date;
}
