// Custom Modules
import Account from './Account.dto';

/** A team as the API returns it: a team of platform staff that tickets are assigned to. */
export default class Team {
    id?: string;
    name?: string;
    /** Short unique label, such as `buildings`. */
    code?: string;
    /** Whether tickets can still be assigned to the team. */
    isActive?: boolean;
    createdOn?: Date;
    updatedOn?: Date;
    /** How many accounts are in the team. Only sent to platform admins and agents. */
    memberCount?: number;
    /** The team's members. Only sent when one team is read. */
    accountList?: Account[];
}
