// Custom Modules
import Account from './Account.dto';
import TicketEventType from '../enums/TicketEventType.enum';

/** One change to a ticket, as the API returns it. */
export default class TicketEvent {
    id?: string;
    /** Who made the change. Null when the system did. */
    actor?: Pick<Account, 'firstName' | 'id' | 'lastName'> | null;
    type?: TicketEventType;
    /** The value before the change: an enum value, an ID, or a ticket tag's slug, as {@link TicketEventType}
     * describes. */
    fromValue?: string | null;
    /** The value after the change, in the same form as {@link TicketEvent.fromValue}. */
    toValue?: string | null;
    /** The person or team {@link TicketEvent.fromValue} names. Only sent with account and team events. */
    fromLabel?: string | null;
    /** The same for {@link TicketEvent.toValue}. */
    toLabel?: string | null;
    createdOn?: Date;
}
