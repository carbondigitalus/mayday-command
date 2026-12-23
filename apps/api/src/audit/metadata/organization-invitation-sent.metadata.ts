// NPM Modules
import { IsIn, IsUUID } from 'class-validator';

// Shared Modules
import { organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** The metadata of `organization.invitation.sent`. Every field an event may carry is declared here, and nothing else
 * is stored, so the invitation's token and the invited email address can't end up in the history. */
export default class OrganizationInvitationSentMetadata {
    /** The invitation that was sent. It links the event to the invited email address, which stays in the invitation. */
    @IsUUID()
    invitationId: string;

    /** The role the invitation offers in the organization. */
    @IsIn(organizationRoles)
    role: AccountRole;
}
