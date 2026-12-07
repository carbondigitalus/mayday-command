// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import EmailJob from '../enums/EmailJob.enum';
import TicketAlertReason from '../enums/TicketAlertReason.enum';
import EmailRecipient from './EmailRecipient.interface';

/** The data queued with each {@link EmailJob}. Queued data travels as JSON, so moments are ISO strings. Every
 * `expiresAt` is when the email's code or link stops working; the email states the time left from it when it's sent. */
export default interface EmailJobPayloads {
    /** An invitation: who sent it, the organization for an organization invite, the role offered and the token for
     * its accept link. */
    [EmailJob.Invitation]: {
        expiresAt: string;
        invitationToken: string;
        inviterName: string;
        organizationName?: string;
        recipient: EmailRecipient;
        /** The role offered. The email describes it in words, so the raw value never reaches the invitee. */
        role: AccountRole;
    };
    /** A two-factor sign-in code, and when it expires. */
    [EmailJob.MFACode]: { expiresAt: string; firstName: string; oneTimePasscode: string; recipient: EmailRecipient };
    /** Confirms a password change. Nothing beyond who it's for. */
    [EmailJob.PasswordChanged]: { firstName: string; recipient: EmailRecipient };
    /** The token for a password reset link, and when it expires. */
    [EmailJob.PasswordReset]: { expiresAt: string; firstName: string; recipient: EmailRecipient; token: string };
    /** A ticket's receipt for its requester: who it is for, the ticket, and who opened it when that wasn't the
     * requester. The email links to the ticket by its ID and carries no message text. */
    [EmailJob.TicketReceived]: {
        firstName: string;
        /** The full name of the staff member who opened the ticket for the requester. Left out when the requester opened
         * it. */
        openedByName?: string;
        recipient: EmailRecipient;
        ticketID: string;
        ticketNumber: number;
        ticketSubject: string;
    };
    /** A staff reply on a ticket, for its requester: who wrote it and which ticket. The email links to the ticket by
     * its ID and carries no message text. */
    [EmailJob.TicketReply]: {
        /** The full name of the staff member who replied. */
        authorName: string;
        firstName: string;
        recipient: EmailRecipient;
        ticketID: string;
        ticketNumber: number;
        ticketSubject: string;
    };
    /** An alert for a ticket's assignee: why, who caused it and which ticket. The email links to the ticket by its ID
     * and carries no message text. */
    [EmailJob.TicketStaffAlert]: {
        /** The full name of the person whose action caused the alert: who assigned the ticket, replied, or opened it. */
        actorName: string;
        /** The assignee's first name. */
        firstName: string;
        reason: TicketAlertReason;
        recipient: EmailRecipient;
        ticketID: string;
        ticketNumber: number;
        ticketSubject: string;
    };
    /** A ticket that was resolved or closed, for its requester. The email links to the ticket by its ID and carries no
     * message text. */
    [EmailJob.TicketStatus]: {
        firstName: string;
        /** Whether the timer sweep closed the ticket on its own, rather than staff. */
        isAutomatic: boolean;
        recipient: EmailRecipient;
        /** The status the ticket moved to. The only two a customer is told about. */
        status: TicketStatus.Closed | TicketStatus.Resolved;
        ticketID: string;
        ticketNumber: number;
        ticketSubject: string;
    };
    /** An email verification code, the token for its link, and when the code expires. */
    [EmailJob.Verification]: {
        expiresAt: string;
        firstName: string;
        oneTimePasscode: string;
        recipient: EmailRecipient;
        token: string;
    };
    /** Welcomes a newly verified account. Nothing beyond who it's for. */
    [EmailJob.Welcome]: { firstName: string; recipient: EmailRecipient };
}
