// NPM Modules
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { ISendMailOptions, MailerService } from '@nestjs-modules/mailer';
import { Queue } from 'bullmq';

// Shared Modules
import { accountRoleDetails } from '@mayday-command/utils/constants/roles.constants';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import LoggerService from 'src/logger/logger.service';
import { emailQueueName } from 'src/message-queue/mq.options';
import ticketTimers from 'src/utils/constants/ticket-timers';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import TicketAlertReason from 'src/utils/enums/TicketAlertReason.enum';
import formatDuration from 'src/utils/helpers/formatDuration';
import EmailJobPayloads from 'src/utils/interfaces/EmailJobPayloads.interface';
import EmailRecipient from 'src/utils/interfaces/EmailRecipient.interface';

/** Builds one email from its job's payload. */
type EmailMessageBuilders = { [J in EmailJob]: (payload: EmailJobPayloads[J]) => ISendMailOptions };

/** The subject's wording for each reason a ticket's assignee is alerted. */
const ticketAlertSubjects: Record<TicketAlertReason, string> = {
    [TicketAlertReason.Assigned]: 'Assigned to you',
    [TicketAlertReason.CustomerReply]: 'New customer reply',
    [TicketAlertReason.NewTicket]: 'New ticket assigned to you'
};

/** The install's transactional emails: queues them for the other modules, and sends each one from its Pug template in
 * `views/emails` when the queue's worker picks it up. */
@Injectable()
export default class EmailService {
    /** The install's name, as the sender display name in `EMAIL_FROM`. Subjects use it, and every template gets it as
     * `brandName` for its header, text and sign-off. */
    private readonly brandName = process.env.EMAIL_FROM;

    /** Each email's template, subject and recipient, and the values its template reads. */
    private readonly messages: EmailMessageBuilders = {
        [EmailJob.Invitation]: (payload) => ({
            context: {
                brandName: this.brandName,
                expiresIn: this.timeLeft(payload.expiresAt),
                inviterName: payload.inviterName,
                organizationName: payload.organizationName,
                roleDescription: accountRoleDetails[payload.role].description,
                roleLabel: accountRoleDetails[payload.role].label,
                url: this.portalURL('/invitation/accept', payload.invitationToken)
            },
            subject: `You've been invited to ${this.brandName}`,
            template: 'invitation',
            to: this.to(payload.recipient)
        }),
        [EmailJob.MFACode]: (payload) => ({
            context: {
                brandName: this.brandName,
                expiresIn: this.timeLeft(payload.expiresAt),
                firstName: payload.firstName,
                oneTimePasscode: payload.oneTimePasscode
            },
            subject: `Your ${this.brandName} sign-in code`,
            template: 'mfa-code',
            to: this.to(payload.recipient)
        }),
        [EmailJob.PasswordChanged]: (payload) => ({
            context: { brandName: this.brandName, firstName: payload.firstName },
            subject: `Your ${this.brandName} password was changed`,
            template: 'password-reset',
            to: this.to(payload.recipient)
        }),
        [EmailJob.PasswordReset]: (payload) => ({
            context: {
                brandName: this.brandName,
                expiresIn: this.timeLeft(payload.expiresAt),
                firstName: payload.firstName,
                url: this.portalURL('/password/reset', payload.token)
            },
            subject: `Reset your ${this.brandName} password`,
            template: 'password-forgot',
            to: this.to(payload.recipient)
        }),
        [EmailJob.TicketReceived]: (payload) => ({
            context: {
                brandName: this.brandName,
                firstName: payload.firstName,
                openedByName: payload.openedByName,
                ticketNumber: payload.ticketNumber,
                ticketSubject: payload.ticketSubject,
                url: this.portalURL(`/ticket/${payload.ticketID}`)
            },
            subject: `[#${payload.ticketNumber}] We received your request: ${payload.ticketSubject}`,
            template: 'ticket-received',
            to: this.to(payload.recipient)
        }),
        [EmailJob.TicketReply]: (payload) => ({
            context: {
                authorName: payload.authorName,
                brandName: this.brandName,
                firstName: payload.firstName,
                ticketNumber: payload.ticketNumber,
                ticketSubject: payload.ticketSubject,
                url: this.portalURL(`/ticket/${payload.ticketID}`)
            },
            subject: `[#${payload.ticketNumber}] New reply: ${payload.ticketSubject}`,
            template: 'ticket-reply',
            to: this.to(payload.recipient)
        }),
        [EmailJob.TicketStaffAlert]: (payload) => ({
            context: {
                actorName: payload.actorName,
                brandName: this.brandName,
                firstName: payload.firstName,
                reason: payload.reason,
                ticketNumber: payload.ticketNumber,
                ticketSubject: payload.ticketSubject,
                url: this.portalURL(`/ticket/${payload.ticketID}`)
            },
            subject: `[#${payload.ticketNumber}] ${ticketAlertSubjects[payload.reason]}: ${payload.ticketSubject}`,
            template: 'ticket-staff-alert',
            to: this.to(payload.recipient)
        }),
        [EmailJob.TicketStatus]: (payload) => ({
            context: {
                brandName: this.brandName,
                days: ticketTimers.find((timer) => timer.fromStatus === payload.status)?.afterDays,
                firstName: payload.firstName,
                isAutomatic: payload.isAutomatic,
                status: payload.status,
                ticketNumber: payload.ticketNumber,
                ticketSubject: payload.ticketSubject,
                url: this.portalURL(`/ticket/${payload.ticketID}`)
            },
            subject: `[#${payload.ticketNumber}] ${payload.status === TicketStatus.Closed ? 'Closed' : 'Resolved'}: ${payload.ticketSubject}`,
            template: 'ticket-status',
            to: this.to(payload.recipient)
        }),
        [EmailJob.Verification]: (payload) => ({
            context: {
                brandName: this.brandName,
                expiresIn: this.timeLeft(payload.expiresAt),
                firstName: payload.firstName,
                oneTimePasscode: payload.oneTimePasscode,
                url: this.portalURL('/verify/email', payload.token)
            },
            subject: `Verify your email for ${this.brandName}`,
            template: 'verify-email',
            to: this.to(payload.recipient)
        }),
        [EmailJob.Welcome]: (payload) => ({
            context: { brandName: this.brandName, firstName: payload.firstName, url: this.portalURL('/login') },
            subject: `Welcome to ${this.brandName}`,
            template: 'welcome',
            to: this.to(payload.recipient)
        })
    };

    /** The `email` queue, the mailer and the logger. */
    constructor(
        @InjectQueue(emailQueueName) private emailQueue: Queue,
        private readonly mailerService: MailerService,
        private logger: LoggerService
    ) {}

    /** Queues `job` with `payload`, to be sent by the queue's worker. The compiler checks the payload against the job. */
    async queue<J extends EmailJob>(job: J, payload: EmailJobPayloads[J]) {
        await this.emailQueue.add(job, payload);
    }

    /** `account` as an email recipient: its address and full name. */
    static recipient(account: Pick<Account, 'email' | 'firstName' | 'lastName'>): EmailRecipient {
        return { address: account.email, name: `${account.firstName} ${account.lastName}` };
    }

    /** Sends `job` now, built from `payload`. The queue's worker calls it. A mail server error is passed straight back
     * to the worker, so BullMQ retries the job and records why it failed. */
    async send<J extends EmailJob>(job: J, payload: EmailJobPayloads[J]) {
        const logContext = 'EmailService-send';
        const build: (payload: EmailJobPayloads[J]) => ISendMailOptions = this.messages[job];

        await this.mailerService.sendMail(build(payload));

        this.logger.debug(`Email ${job} sent successfully`, logContext);
    }

    /** A link to `path` in the portal, at `PORTAL_URL`. A `token` always goes in the `token` query parameter, never in
     * the path, so the logger's query redaction hides it wherever the link is logged. */
    private portalURL(path: string, token?: string) {
        const link = `${this.trimTrailingSlashes(process.env.PORTAL_URL)}${path}`;

        return token ? `${link}?token=${encodeURIComponent(token)}` : link;
    }

    /** How long until `expiresAt`, as the email states it, such as `10 minutes`. It's measured when the email is sent,
     * so a send that was delayed or retried never claims more time than is left. */
    private timeLeft(expiresAt: string) {
        return formatDuration(new Date(expiresAt).getTime() - Date.now());
    }

    /** `recipient` as the mailer's `to`: name and address together when the name is known, the address alone when it
     * isn't. */
    private to(recipient: EmailRecipient) {
        return recipient.name ? { address: recipient.address, name: recipient.name } : recipient.address;
    }

    /** `value` without the slashes at its end, so a `PORTAL_URL` written with or without them gives the same links. */
    private trimTrailingSlashes(value: string) {
        let end = value.length;

        while (end > 0 && value[end - 1] === '/') {
            end -= 1;
        }

        return value.slice(0, end);
    }
}
