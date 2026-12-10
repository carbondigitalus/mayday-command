// NPM Modules
import { getQueueToken } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import request from 'supertest';
import { DataSource } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { accountWithRole, registerAccount, setupAdminAccount, signedInCustomer } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { readStoredObject } from './support/storage';
import StorageService from 'src/assets/storage.service';
import EmailProcessor from 'src/email/email.processor';
import { emailQueueName } from 'src/message-queue/mq.options';
import MessageQueueService from 'src/message-queue/mq.service';

/** An ID nothing has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

/** A failed job as `GET /message-queue/failed-jobs` summarizes it. */
interface FailedJob {
    /** How many times the worker has tried it. */
    attemptsMade: number;
    /** The job's ID. */
    id: string;
}

describe('the email queue routes and the error shapes', () => {
    let harness: IntegrationApp;

    beforeAll(async () => {
        harness = await createIntegrationApp();
    });

    /** Every test starts on a new install, with no failed job left in Redis by another. */
    beforeEach(async () => {
        await harness.reset();
        await emailQueue().clean(0, 0, 'failed');
    });

    afterAll(async () => {
        await harness.close();
    });

    /** The queue the app sends its email through. */
    function emailQueue(): Queue {
        return harness.app.get<Queue>(getQueueToken(emailQueueName));
    }

    /** Queues a job the worker has no handler for, which fails on its one attempt. */
    async function addDoomedJob(): Promise<string> {
        const job = await emailQueue().add('unknown-job', { secret: 'SECRET-JOB-DATA' }, { attempts: 1 });

        return job.id as string;
    }

    /** Waits for the failed list, read as `admin`, to satisfy `isReady`.
     * @throws Error when it doesn't within 10 seconds. */
    async function failedJobs(admin: Client, isReady: (jobs: FailedJob[]) => boolean): Promise<FailedJob[]> {
        const deadline = Date.now() + 10000;
        let jobs: FailedJob[] = [];

        while (Date.now() < deadline) {
            jobs = (await admin.get('/message-queue/failed-jobs')).body.data;

            if (isReady(jobs)) {
                return jobs;
            }

            await new Promise((resolve) => setTimeout(resolve, 50));
        }

        throw new Error(`The failed jobs never matched. Last seen: ${JSON.stringify(jobs)}`);
    }

    it('J1. lets a platform admin list, retry and remove failed email jobs, without showing their data', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const firstID = await addDoomedJob();
        const [listed] = await failedJobs(admin, (jobs) => jobs.length === 1);

        expect(listed).toMatchObject({
            attemptsMade: 1,
            failedReason: 'Unsupported email job type: unknown-job',
            id: firstID,
            name: 'unknown-job',
            timestamp: expect.any(Number)
        });
        expect(listed).not.toHaveProperty('data');

        const list = await admin.get('/message-queue/failed-jobs');

        expect(JSON.stringify(list.body)).not.toContain('SECRET-JOB-DATA');
        expect((await admin.get('/message-queue/stats')).body.data).toMatchObject({ failed: 1 });
        expect(await harness.app.get(MessageQueueService).removeExpiredFailedJobs()).toBe(0);

        const retried = await admin.post(`/message-queue/retry/${firstID}`);

        expect(retried.status).toBe(201);
        expect(retried.body.data).toEqual({ jobID: firstID, message: 'Job retried successfully', success: true });
        await failedJobs(admin, (jobs) => jobs.length === 1 && jobs[0].attemptsMade > 1);

        const secondID = await addDoomedJob();

        await failedJobs(admin, (jobs) => jobs.length === 2);

        expect((await admin.post('/message-queue/retry-all')).body.data).toMatchObject({
            retriedCount: 2,
            success: true
        });
        await failedJobs(admin, (jobs) => jobs.length === 2 && jobs.every((job) => job.attemptsMade > 1));

        const removed = await admin.delete(`/message-queue/jobs/${secondID}`);

        expect(removed.status).toBe(200);
        expect(removed.body.data).toMatchObject({ jobID: secondID, success: true });
        expect((await failedJobs(admin, (jobs) => jobs.length === 1))[0].id).toBe(firstID);

        for (const missing of [
            await admin.delete(`/message-queue/jobs/${secondID}`),
            await admin.post(`/message-queue/retry/${secondID}`)
        ]) {
            expect(missing.status).toBe(404);
            expect(missing.body.message).toBe(`Job with ID ${secondID} not found.`);
        }

        expect((await admin.delete('/message-queue/failed-jobs')).body.data).toMatchObject({ removedCount: 1 });
        expect((await admin.get('/message-queue/failed-jobs')).body.data).toEqual([]);

        const account = await registerAccount(harness, 'after@example.com');

        await harness.mailbox.waitFor({ subject: /Verify your email/, to: account.email });
    });

    it('J1. refuses everyone but a platform admin on every queue route', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const agent = await accountWithRole(harness, admin, 'agent@example.com', AccountRole.PlatformAgent);
        const customer = await signedInCustomer(harness, 'customer@example.com');
        const jobID = await addDoomedJob();

        await failedJobs(admin, (jobs) => jobs.length === 1);

        for (const client of [agent.client, customer.client]) {
            expect((await client.get('/message-queue/failed-jobs')).status).toBe(403);
            expect((await client.get('/message-queue/stats')).status).toBe(403);
            expect((await client.delete('/message-queue/failed-jobs')).status).toBe(403);
            expect((await client.delete(`/message-queue/jobs/${jobID}`)).status).toBe(403);
            expect((await client.post('/message-queue/retry-all')).status).toBe(403);
            expect((await client.post(`/message-queue/retry/${jobID}`)).status).toBe(403);
        }

        expect([401, 403]).toContain((await harness.client().get('/message-queue/failed-jobs')).status);
        expect((await admin.get('/message-queue/failed-jobs')).body.data).toHaveLength(1);
    });

    it('J3. answers errors in one shape, from the routes and the real filters, outside the data wrapper', async () => {
        const { client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const customer = await signedInCustomer(harness, 'customer@example.com');

        const noRoute = await admin.get('/nope');

        expect(noRoute.status).toBe(404);
        expect(noRoute.body).toEqual({ error: 'Not Found', message: 'Cannot GET /nope', statusCode: 404 });

        const noRecord = await admin.get(`/ticket/${unknownID}`);

        expect(noRecord.status).toBe(404);
        expect(noRecord.body).toEqual({ error: 'Not Found', message: 'Ticket not found.', statusCode: 404 });

        await admin.post('/department', { code: 'support', name: 'Support' });
        await admin.post('/tag', { label: 'Parts', slug: 'parts' });

        for (const duplicate of [
            await admin.post('/department', { code: 'support', name: 'Again' }),
            await admin.post('/tag', { label: 'Again', slug: 'parts' })
        ]) {
            expect(duplicate.status).toBe(409);
            expect(duplicate.body).toEqual({
                error: 'Conflict',
                message: 'A record with these values already exists.',
                statusCode: 409
            });
        }

        const invalid = await admin.post('/department', {});

        expect(invalid.status).toBe(400);
        expect(invalid.body).toEqual({
            error: 'Bad Request',
            message: expect.arrayContaining([expect.stringContaining('code'), expect.stringContaining('name')]),
            statusCode: 400
        });

        const unreadable = await request(harness.app.getHttpServer())
            .post('/account/login')
            .set('Content-Type', 'application/json')
            .send('{not json');

        expect(unreadable.status).toBe(400);
        expect(unreadable.body).toMatchObject({ statusCode: 400 });

        const forbidden = await customer.client.post('/department', { code: 'sales', name: 'Sales' });

        expect(forbidden.status).toBe(403);
        expect(forbidden.body).toMatchObject({ error: 'Forbidden', statusCode: 403 });

        const badToken = await harness
            .client()
            .post('/verification/email/confirm', { emailVerificationToken: 'nonsense', oneTimePasscode: '123456' });

        expect(badToken.status).toBe(403);
        expect(badToken.body).toEqual({ error: 'Forbidden', message: 'Invalid token.', statusCode: 403 });
    });
});

describe('the stack behind the API', () => {
    it('J2. connects to PostgreSQL, Redis and storage, and closes its connections on shutdown', async () => {
        const harness = await createIntegrationApp();
        const dataSource = harness.app.get(DataSource);
        const processor = harness.app.get(EmailProcessor);
        let isClosed = false;

        try {
            expect(await dataSource.query('SELECT current_database() AS name')).toEqual([
                { name: process.env.DB_TABLE }
            ]);
            expect(await harness.app.get<Queue>(getQueueToken(emailQueueName)).getJobCounts()).toHaveProperty(
                'waiting'
            );
            expect(processor.worker.isRunning()).toBe(true);

            const storage = harness.app.get(StorageService);
            const key = 'integration/health.txt';

            await storage.upload(key, Buffer.from('healthy'), 'text/plain');

            expect(await readStoredObject(key)).toEqual(Buffer.from('healthy'));

            await storage.delete(key);

            expect(await readStoredObject(key)).toBeUndefined();

            await harness.close();
            isClosed = true;

            expect(dataSource.isInitialized).toBe(false);
            expect(processor.worker.isRunning()).toBe(false);
        } finally {
            if (!isClosed) {
                await harness.close();
            }
        }
    });
});
