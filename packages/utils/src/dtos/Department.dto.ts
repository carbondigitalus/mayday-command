// Custom Modules
import Account from './Account.dto';

/** A department as the API returns it: a team of platform staff that tickets are assigned to. */
export default class Department {
    id?: string;
    name?: string;
    /** Short unique label, such as `buildings`. */
    code?: string;
    /** Whether tickets can still be assigned to the department. */
    isActive?: boolean;
    createdOn?: Date;
    updatedOn?: Date;
    /** How many accounts are in the department. Only sent to platform admins and agents. */
    memberCount?: number;
    /** The department's members. Only sent when one department is read. */
    accountList?: Account[];
}
