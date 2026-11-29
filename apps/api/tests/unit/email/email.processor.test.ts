// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';
import { Job } from 'bullmq';

// Custom Modules
import EmailProcessor from 'src/email/email.processor';
import EmailService from 'src/email/email.service';
import LoggerService from 'src/logger/logger.service';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import EmailJobPayloads from 'src/utils/interfaces/EmailJobPayloads.interface';

describe('EmailProcessor', () => {
    let processor: EmailProcessor;
    let emailService: { send: jest.Mock };
    let logger: { debug: jest.Mock; error: jest.Mock; warn: jest.Mock };

    const welcome: EmailJobPayloads[EmailJob.Welcome] = {
        firstName: 'Jane',
        recipient: { address: 'jane@example.com', name: 'Jane Doe' }
    };

    /** A queued job as the worker receives it. BullMQ only builds real jobs against a live queue, so this one
     * assertion stands in for that. */
    const makeJob = (name: string, data: EmailJobPayloads[EmailJob]) =>
        ({ data, id: 'job-1', name }) as Job<EmailJobPayloads[EmailJob]>;

    beforeEach(async () => {
        emailService = { send: jest.fn().mockResolvedValue(undefined) };
        logger = { debug: jest.fn(), error: jest.fn(), warn: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EmailProcessor,
                { provide: EmailService, useValue: emailService },
                { provide: LoggerService, useValue: logger }
            ]
        }).compile();

        processor = module.get(EmailProcessor);
    });

    it.each(Object.values(EmailJob))('sends a %s job through the email service', async (name) => {
        await processor.process(makeJob(name, welcome));

        expect(emailService.send).toHaveBeenCalledWith(name, welcome);
    });

    it('reports the job as completed, without the recipient, since results are stored with the job', async () => {
        await expect(processor.process(makeJob(EmailJob.Welcome, welcome))).resolves.toEqual({
            emailType: EmailJob.Welcome,
            processedAt: expect.any(String),
            status: 'completed'
        });
    });

    it('refuses a job name it does not know, so it fails instead of silently doing nothing', async () => {
        await expect(processor.process(makeJob('welcome-email', welcome))).rejects.toThrow(
            'Unsupported email job type: welcome-email'
        );
        expect(emailService.send).not.toHaveBeenCalled();
    });

    it('logs a failed job by name, ID and attempt, never with its data', () => {
        const job = makeJob(EmailJob.PasswordReset, {
            expiresAt: '2026-12-01T12:15:00.000Z',
            firstName: 'Jane',
            recipient: { address: 'jane@example.com', name: 'Jane Doe' },
            token: 'live-reset-token'
        });
        job.attemptsMade = 3;

        processor.onFailed(job, new Error('smtp down'));

        expect(logger.error).toHaveBeenCalledWith(
            'Email job password-reset (job-1) failed on attempt 3: smtp down',
            expect.any(String),
            'EmailProcessor-onFailed'
        );
        expect(JSON.stringify(logger.error.mock.calls)).not.toContain('live-reset-token');
        expect(JSON.stringify(logger.error.mock.calls)).not.toContain('jane@example.com');
    });

    it('passes a sending failure back to the queue, so it retries the job', async () => {
        emailService.send.mockRejectedValue(new Error('smtp down'));

        await expect(processor.process(makeJob(EmailJob.Welcome, welcome))).rejects.toThrow('smtp down');
    });
});
