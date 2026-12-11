// Custom Modules
import Account from './Account.dto';
import Department from './Department.dto';
import Organization from './Organization.dto';
import Tag from './Tag.dto';
import TicketEvent from './TicketEvent.dto';
import TicketMessage from './TicketMessage.dto';
import TicketPriority from '../enums/TicketPriority.enum';
import TicketStatus from '../enums/TicketStatus.enum';
import TicketType from '../enums/TicketType.enum';

/** A ticket as the API returns it. The list sends a summary; reading one ticket adds its messages and events. */
export default class Ticket {
    id?: string;
    /** The number people use to refer to the ticket, such as `1042`. */
    number?: number;
    subject?: string;
    status?: TicketStatus;
    priority?: TicketPriority;
    type?: TicketType;
    organization?: Pick<Organization, 'id' | 'isActive' | 'name'>;
    requester?: Pick<Account, 'email' | 'firstName' | 'id' | 'lastName'>;
    createdBy?: Pick<Account, 'firstName' | 'id' | 'lastName'>;
    assignedDepartment?: Pick<Department, 'code' | 'id' | 'isActive' | 'name'> | null;
    assignedAccount?: Pick<Account, 'firstName' | 'id' | 'lastName' | 'role'> | null;
    /** Only sent to platform staff. */
    tagList?: Tag[];
    createdOn?: Date;
    /** When the ticket last had any activity. */
    updatedOn?: Date;
    statusChangedOn?: Date;
    messageList?: TicketMessage[];
    eventList?: TicketEvent[];
}
