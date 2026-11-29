// NPM Modules
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Job } from 'bullmq';

// Custom Modules
import EmailService from './email.service';
import LoggerService from 'src/logger/logger.service';
import { emailQueueName } from 'src/message-queue/mq.options';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import EmailJobPayloads from 'src/utils/interfaces/EmailJobPayloads.interface';

/** Whether `name` is one of the {@link EmailJob} names this worker sends. */
const isEmailJob = (name: string): name is EmailJob => Object.values<string>(EmailJob).includes(name);

/** The `email` queue's worker: sends each queued email, one at a time. A job that throws is retried by BullMQ with
 * backoff, then kept as failed (see `MessageQueueModule`). */
@Injectable()
@Processor(emailQueueName, { concurrency: 1 })
export default class EmailProcessor extends WorkerHost {
    /** The email service, which sends each job, and the logger. */
    constructor(
        private emailService: EmailService,
        private logger: LoggerService
    ) {
        super();
    }

    /** Logs a job that failed: its name, ID, attempts so far and error, never its data, which holds codes and tokens.
     * Errors thrown in a worker never reach the app's exception filters, so this is where they're recorded. */
    @OnWorkerEvent('failed')
    onFailed(job: Job<EmailJobPayloads[EmailJob]>, error: Error) {
        this.logger.error(
            `Email job ${job.name} (${job.id}) failed on attempt ${job.attemptsMade}: ${error.message}`,
            error.stack,
            'EmailProcessor-onFailed'
        );
    }

    /** Sends the email for `job`, by its name. An unknown name fails the job instead of being skipped.
     * @throws Error for an unknown job name, or whatever sending threw, so BullMQ retries the job. */
    async process(job: Job<EmailJobPayloads[EmailJob]>) {
        const { data, name } = job;
        const logContext = 'EmailProcessor-process';

        if (!isEmailJob(name)) {
            throw new Error(`Unsupported email job type: ${name}`);
        }

        await this.emailService.send(name, data);

        this.logger.debug(`Email job ${name} (${job.id}) completed`, logContext);

        return { emailType: name, processedAt: new Date().toISOString(), status: 'completed' };
    }
}
