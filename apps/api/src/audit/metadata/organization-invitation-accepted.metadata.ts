// NPM Modules
import { IsIn, IsUUID } from 'class-validator';

// Shared Modules
import { organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** The metadata of `organization.invitation.accepted`. Every field an event may carry is declared here, and nothing else
 * is stored, so the invitation's token and the invited email address can't end up in the history. */
export default class OrganizationInvitationAcceptedMetadata {
    /** The invitation that was accepted. It links the event to the invited email address, which stays in the invitation. */
    @IsUUID()
    invitationId: string;

    /** The role the invitation offered in the organization. */
    @IsIn(organizationRoles)
    role: AccountRole;
}
