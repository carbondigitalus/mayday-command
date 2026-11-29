// NPM Modules
import { getQueueToken } from '@nestjs/bullmq';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

// Custom Modules
import LoggerService from 'src/logger/logger.service';
import { emailQueueName } from 'src/message-queue/mq.options';
import MessageQueueService from 'src/message-queue/mq.service';

describe('MessageQueueService', () => {
    let service: MessageQueueService;
    let emailQueue: { clean: jest.Mock; getFailed: jest.Mock; getJob: jest.Mock; getJobCounts: jest.Mock };

    /** A queued job's controls, as the queue hands them back. */
    const buildJob = (isActive = false) => ({
        isActive: jest.fn().mockResolvedValue(isActive),
        remove: jest.fn(),
        retry: jest.fn()
    });

    beforeEach(async () => {
        emailQueue = { clean: jest.fn(), getFailed: jest.fn(), getJob: jest.fn(), getJobCounts: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                MessageQueueService,
                { provide: getQueueToken(emailQueueName), useValue: emailQueue },
                { provide: LoggerService, useValue: { debug: jest.fn(), warn: jest.fn() } }
            ]
        }).compile();

        service = module.get(MessageQueueService);
    });

    describe('getFailedJobs', () => {
        it('summarizes each failed job without its data, which holds codes and tokens', async () => {
            emailQueue.getFailed.mockResolvedValue([
                {
                    attemptsMade: 3,
                    data: { recipient: { address: 'jane@example.com' }, token: 'live-reset-token' },
                    failedReason: 'smtp down',
                    finishedOn: 1_800_000_100_000,
                    id: '1',
                    name: 'password-reset',
                    timestamp: 1_800_000_000_000
                }
            ]);

            const result = await service.getFailedJobs();

            expect(result).toEqual([
                {
                    attemptsMade: 3,
                    failedReason: 'smtp down',
                    finishedOn: 1_800_000_100_000,
                    id: '1',
                    name: 'password-reset',
                    timestamp: 1_800_000_000_000
                }
            ]);
            expect(JSON.stringify(result)).not.toContain('live-reset-token');
            expect(JSON.stringify(result)).not.toContain('jane@example.com');
        });

        it('lets a queue error through to the exception filters unchanged', async () => {
            const error = new Error('redis down');
            emailQueue.getFailed.mockRejectedValue(error);

            await expect(service.getFailedJobs()).rejects.toBe(error);
        });
    });

    describe('getQueueStats', () => {
        it("returns the queue's job counts", async () => {
            const stats = { active: 0, completed: 4, failed: 1, waiting: 2 };
            emailQueue.getJobCounts.mockResolvedValue(stats);

            await expect(service.getQueueStats()).resolves.toBe(stats);
        });
    });

    describe('removeAllFailedJobs', () => {
        it('removes every failed job and reports how many', async () => {
            const jobs = [buildJob(), buildJob()];
            emailQueue.getFailed.mockResolvedValue(jobs);

            await expect(service.removeAllFailedJobs()).resolves.toEqual({
                message: 'Removed 2 failed jobs',
                removedCount: 2,
                success: true
            });
            jobs.forEach((job) => expect(job.remove).toHaveBeenCalled());
        });
    });

    describe('removeExpiredFailedJobs', () => {
        it('removes every failed job older than 7 days, with no limit, and returns how many', async () => {
            emailQueue.clean.mockResolvedValue(['1', '2']);

            await expect(service.removeExpiredFailedJobs()).resolves.toBe(2);
            expect(emailQueue.clean).toHaveBeenCalledWith(7 * 24 * 60 * 60 * 1000, 0, 'failed');
        });
    });

    describe('removeJob', () => {
        it('removes a job no worker is running', async () => {
            const job = buildJob();
            emailQueue.getJob.mockResolvedValue(job);

            await expect(service.removeJob('7')).resolves.toEqual({
                jobID: '7',
                message: 'Job removed successfully',
                success: true
            });
            expect(job.remove).toHaveBeenCalled();
        });

        it('refuses to remove a job a worker is running (409)', async () => {
            const job = buildJob(true);
            emailQueue.getJob.mockResolvedValue(job);

            await expect(service.removeJob('7')).rejects.toThrow(ConflictException);
            expect(job.remove).not.toHaveBeenCalled();
        });

        it('returns 404 for a job that does not exist', async () => {
            emailQueue.getJob.mockResolvedValue(undefined);

            await expect(service.removeJob('9')).rejects.toThrow(NotFoundException);
        });
    });

    describe('retryAllFailedJobs', () => {
        it('retries every failed job and reports how many', async () => {
            const jobs = [buildJob(), buildJob()];
            emailQueue.getFailed.mockResolvedValue(jobs);

            await expect(service.retryAllFailedJobs()).resolves.toEqual({
                message: 'Retried 2 failed jobs',
                retriedCount: 2,
                success: true
            });
            jobs.forEach((job) => expect(job.retry).toHaveBeenCalled());
        });

        it('says so when there is nothing to retry', async () => {
            emailQueue.getFailed.mockResolvedValue([]);

            await expect(service.retryAllFailedJobs()).resolves.toEqual({
                message: 'No failed jobs found',
                retriedCount: 0,
                success: true
            });
        });
    });

    describe('retryFailedJob', () => {
        it('retries the job', async () => {
            const job = buildJob();
            emailQueue.getJob.mockResolvedValue(job);

            await expect(service.retryFailedJob('7')).resolves.toEqual({
                jobID: '7',
                message: 'Job retried successfully',
                success: true
            });
            expect(job.retry).toHaveBeenCalled();
        });

        it('returns 404 for a job that does not exist', async () => {
            emailQueue.getJob.mockResolvedValue(undefined);

            await expect(service.retryFailedJob('9')).rejects.toThrow(NotFoundException);
        });
    });
});
