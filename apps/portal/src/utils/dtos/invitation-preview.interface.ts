// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** What `POST /invitation/preview` answers: who invited whom, to what. */
export default interface InvitationPreviewDTO {
    invitedEmail: string;
    inviterFirstName: string;
    inviterLastName: string;
    organizationName?: string;
    role: AccountRole;
}
