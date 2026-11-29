// NPM Modules
import { InjectQueue } from '@nestjs/bullmq';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';

// Custom Modules
import { emailQueueName, failedJobRetentionMS } from './mq.options';
import LoggerService from 'src/logger/logger.service';

/** Staff tools for the email queue: its counts, and its failed jobs to review, retry or remove. Queue errors aren't
 * caught here; they reach the app's exception filters like any other error. */
@Injectable()
export default class MessageQueueService {
    /** The email queue, and the logger. */
    constructor(
        @InjectQueue(emailQueueName) private emailQueue: Queue,
        private logger: LoggerService
    ) {}

    /** Every failed email job, as a summary: its ID, name, attempts, error and times. The job's data is never
     * returned, because it holds the email's codes and tokens. */
    async getFailedJobs() {
        const logContext = 'MessageQueueService-getFailedJobs';

        const failedJobs = await this.emailQueue.getFailed();

        this.logger.debug(`Retrieved ${failedJobs.length} failed email job(s)`, logContext);

        return failedJobs.map((job) => ({
            attemptsMade: job.attemptsMade,
            failedReason: job.failedReason,
            finishedOn: job.finishedOn,
            id: job.id,
            name: job.name,
            timestamp: job.timestamp
        }));
    }

    /** How many email jobs are in each state: waiting, active, completed, failed and so on. */
    async getQueueStats() {
        const logContext = 'MessageQueueService-getQueueStats';

        const stats = await this.emailQueue.getJobCounts();

        this.logger.debug(
            `Queue stats: waiting=${stats.waiting}, active=${stats.active}, completed=${stats.completed}, failed=${stats.failed}`,
            logContext
        );

        return stats;
    }

    /** Drops every failed job now, without waiting for them to expire. Useful for ones that can never succeed, such
     * as a job name a stale worker doesn't know, or an email to a throwaway address. */
    async removeAllFailedJobs() {
        const logContext = 'MessageQueueService-removeAllFailedJobs';

        const failedJobs = await this.emailQueue.getFailed();

        await Promise.all(failedJobs.map((job) => job.remove()));

        this.logger.debug(`Removed ${failedJobs.length} failed email job(s)`, logContext);

        return { message: `Removed ${failedJobs.length} failed jobs`, removedCount: failedJobs.length, success: true };
    }

    /** Drops failed jobs older than {@link failedJobRetentionMS}. The queue's own `removeOnFail` age only runs when
     * another job fails, so without this a failed job, and the codes and tokens in it, could stay in Redis long past
     * its retention when nothing else fails. The daily cron job runs it. Returns how many were removed. */
    async removeExpiredFailedJobs() {
        const logContext = 'MessageQueueService-removeExpiredFailedJobs';

        const removedIDs = await this.emailQueue.clean(failedJobRetentionMS, 0, 'failed');

        this.logger.debug(`Removed ${removedIDs.length} expired failed email job(s)`, logContext);

        return removedIDs.length;
    }

    /** Drops one job in any state (failed, waiting, delayed and so on), except one a worker is running right now,
     * which can't be removed out from under it.
     * @throws NotFoundException when no job has that ID.
     * @throws ConflictException when a worker is running it. */
    async removeJob(jobID: string) {
        const logContext = 'MessageQueueService-removeJob';

        const job = await this.emailQueue.getJob(jobID);

        if (!job) {
            this.logger.warn(`Job not found for removal: ${jobID}`, logContext);
            throw new NotFoundException(`Job with ID ${jobID} not found.`);
        }

        if (await job.isActive()) {
            throw new ConflictException(`Job ${jobID} is being processed and cannot be removed.`);
        }

        await job.remove();

        this.logger.debug(`Removed job: ${jobID}`, logContext);

        return { jobID, message: 'Job removed successfully', success: true };
    }

    /** Sends every failed job back to the queue to try again. */
    async retryAllFailedJobs() {
        const logContext = 'MessageQueueService-retryAllFailedJobs';

        const failedJobs = await this.emailQueue.getFailed();

        await Promise.all(failedJobs.map((job) => job.retry()));

        this.logger.debug(`Retried ${failedJobs.length} failed email job(s)`, logContext);

        return {
            message: failedJobs.length ? `Retried ${failedJobs.length} failed jobs` : 'No failed jobs found',
            retriedCount: failedJobs.length,
            success: true
        };
    }

    /** Sends one failed job back to the queue to try again.
     * @throws NotFoundException when no job has that ID. */
    async retryFailedJob(jobID: string) {
        const logContext = 'MessageQueueService-retryFailedJob';

        const job = await this.emailQueue.getJob(jobID);

        if (!job) {
            this.logger.warn(`Job not found for retry: ${jobID}`, logContext);
            throw new NotFoundException(`Job with ID ${jobID} not found.`);
        }

        await job.retry();

        this.logger.debug(`Retried job: ${jobID}`, logContext);

        return { jobID, message: 'Job retried successfully', success: true };
    }
}
