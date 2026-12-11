// NPM Modules
import { Injectable } from '@nestjs/common';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import Ticket from 'src/database/ticket.entity';
import EmailService from 'src/email/email.service';
import LoggerService from 'src/logger/logger.service';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import TicketAlertReason from 'src/utils/enums/TicketAlertReason.enum';
import EmailJobPayloads from 'src/utils/interfaces/EmailJobPayloads.interface';

/** What an email needs to know about someone. */
type NotifiableAccount = Pick<Account, 'email' | 'firstName' | 'id' | 'isActive' | 'lastName'>;

/** Who made a change, as far as the emails are concerned. */
type NotificationActor = Pick<Account, 'firstName' | 'id' | 'lastName' | 'role'>;

/** A ticket with the two people its emails go to loaded, as {@link NotifiableAccount}s. */
type NotifiableTicket = Pick<Ticket, 'id' | 'number' | 'subject'> & {
    assignedAccount?: NotifiableAccount | null;
    /** Null when the requester may no longer see the ticket. */
    requester: NotifiableAccount | null;
};

/** The emails about a ticket, all of which name it. */
type TicketEmailJob =
    EmailJob.TicketReceived | EmailJob.TicketReply | EmailJob.TicketStaffAlert | EmailJob.TicketStatus;

/** Someone's first and last name together. */
const fullName = (person: Pick<Account, 'firstName' | 'lastName'>) => `${person.firstName} ${person.lastName}`;

/** Decides who is emailed about what happens on a ticket, and queues those emails. Only the ticket's requester and its
 * assignee are ever emailed, never the person who made the change (except the receipt for a ticket they opened
 * themselves), and never a deactivated account or a requester who can no longer see the ticket. An internal note emails nobody. Each method runs after the change
 * has been saved: a queue failure is logged and swallowed, since it must not undo or fail a change that already
 * happened. The ticket must be loaded with its requester and assignee, including their email and `isActive`. */
@Injectable()
export default class TicketNotificationService {
    /** The email service, which queues each email, and the logger. */
    constructor(
        private emailService: EmailService,
        private logger: LoggerService
    ) {}

    /** Tells the ticket's assignee it was assigned to them, unless they did it themselves or nobody is assigned. */
    async assigned(ticket: NotifiableTicket, actor: NotificationActor) {
        await this.alertAssignee(ticket, actor, TicketAlertReason.Assigned);
    }

    /** Sends the requester a receipt, naming the staff member when someone else opened the ticket, and alerts the
     * assignee, when one was set at creation and isn't the creator. */
    async created(ticket: NotifiableTicket, creator: NotificationActor) {
        const { requester } = ticket;

        if (requester?.isActive) {
            await this.queue(
                EmailJob.TicketReceived,
                {
                    firstName: requester.firstName,
                    openedByName: creator.id === requester.id ? undefined : fullName(creator),
                    recipient: EmailService.recipient(requester),
                    ticketID: ticket.id,
                    ticketNumber: ticket.number,
                    ticketSubject: ticket.subject
                },
                'TicketNotificationService-created'
            );
        }

        await this.alertAssignee(ticket, creator, TicketAlertReason.NewTicket);
    }

    /** Tells the other side about a reply: a staff reply goes to the requester, and a customer's to the assignee. An
     * internal note emails nobody. */
    async replied(ticket: NotifiableTicket, author: NotificationActor, isInternal: boolean) {
        if (isInternal) {
            return;
        }

        if (!author.role || !platformRoles.includes(author.role)) {
            await this.alertAssignee(ticket, author, TicketAlertReason.CustomerReply);

            return;
        }

        const { requester } = ticket;

        if (!requester?.isActive || requester.id === author.id) {
            return;
        }

        await this.queue(
            EmailJob.TicketReply,
            {
                authorName: fullName(author),
                firstName: requester.firstName,
                recipient: EmailService.recipient(requester),
                ticketID: ticket.id,
                ticketNumber: ticket.number,
                ticketSubject: ticket.subject
            },
            'TicketNotificationService-replied'
        );
    }

    /** Tells the requester the ticket was resolved or closed. `actor` is null when the timer sweep did it. Any other
     * status, or the requester's own change, emails nobody. */
    async statusChanged(ticket: NotifiableTicket, status: TicketStatus, actor: NotificationActor | null) {
        const { requester } = ticket;

        if (
            (status !== TicketStatus.Closed && status !== TicketStatus.Resolved) ||
            !requester?.isActive ||
            requester.id === actor?.id
        ) {
            return;
        }

        await this.queue(
            EmailJob.TicketStatus,
            {
                firstName: requester.firstName,
                isAutomatic: actor === null,
                recipient: EmailService.recipient(requester),
                status,
                ticketID: ticket.id,
                ticketNumber: ticket.number,
                ticketSubject: ticket.subject
            },
            'TicketNotificationService-statusChanged'
        );
    }

    /** Alerts the ticket's assignee for `reason`. Nobody is alerted when no one is assigned, the assignee is
     * deactivated, or the assignee is `actor`. */
    private async alertAssignee(ticket: NotifiableTicket, actor: NotificationActor, reason: TicketAlertReason) {
        const assignee = ticket.assignedAccount;

        if (!assignee || !assignee.isActive || assignee.id === actor.id) {
            return;
        }

        await this.queue(
            EmailJob.TicketStaffAlert,
            {
                actorName: fullName(actor),
                firstName: assignee.firstName,
                reason,
                recipient: EmailService.recipient(assignee),
                ticketID: ticket.id,
                ticketNumber: ticket.number,
                ticketSubject: ticket.subject
            },
            'TicketNotificationService-alertAssignee'
        );
    }

    /** Queues `job`. A failure is logged and not thrown: the ticket change it reports is already saved. */
    private async queue<J extends TicketEmailJob>(job: J, payload: EmailJobPayloads[J], logContext: string) {
        try {
            await this.emailService.queue(job, payload);
        } catch (error) {
            this.logger.error(
                `Could not queue ${job} for ticket ${payload.ticketNumber}: ${error instanceof Error ? error.message : String(error)}`,
                error instanceof Error ? error.stack : undefined,
                logContext
            );
        }
    }
}
