// NPM Modules
import { getQueueToken } from '@nestjs/bullmq';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage } from '@nestjs/throttler';
import { Queue } from 'bullmq';
import { DataSource } from 'typeorm';

// Custom Modules
import Client from './client';
import { assertTestEnvironment } from './environment';
import { Mailbox, startMailbox } from './mailbox';
import AppModule from 'src/app.module';
import configureApp from 'src/app.setup';
import { emailQueueName } from 'src/message-queue/mq.options';

/** The running API and what a test needs to use it. */
export interface IntegrationApp {
    /** The API, started the way `main.ts` starts it, against the real test database, queue and bucket. */
    app: NestExpressApplication;
    /** Stops the API and the test mail server, and empties the email queue. */
    close: () => Promise<void>;
    /** A new browser stand-in with no session. */
    client: () => Client;
    /** Every email the API sends, as received by a real mail server. */
    mailbox: Mailbox;
    /** Empties every table, so the next test starts on a new install with no accounts. */
    reset: () => Promise<void>;
}

/** A rate limiter that counts nothing. The suites make far more sign-in, registration and code requests than the
 * per-IP limit allows, from the one address they all share, and being blocked for 15 minutes would fail them for a
 * reason that has nothing to do with what they test. The limiter has its own tests in `tests/e2e`. */
const unlimitedThrottling: ThrottlerStorage = {
    increment: async () => ({ isBlocked: false, timeToBlockExpire: 0, timeToExpire: 0, totalHits: 1 })
};

/** Deletes every row and keeps the tables, which is far quicker than making them again for each test. One statement
 * names them all, so the foreign keys between them don't matter. A table a migration makes, not `synchronize`, is
 * left out: the audit table refuses truncation by design, and its rows are never anyone's to clear. */
async function emptyTables(dataSource: DataSource): Promise<void> {
    const tables = dataSource.entityMetadatas
        .filter(({ synchronize }) => synchronize)
        .map(({ tablePath }) => dataSource.driver.escape(tablePath))
        .join(', ');

    await dataSource.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`);
}

/** Starts the API for one suite. Its tables are dropped and made again, the synchronized ones from the entities and the
 * rest by running the migrations, so the suite begins on a new install with no accounts. The real email queue and worker run, and the email goes to a mail server of the suite's own. Rate limiting
 * is off.
 * @throws Error when the database, queue prefix or bucket isn't a test one. */
export default async function createIntegrationApp(): Promise<IntegrationApp> {
    assertTestEnvironment();

    const mailbox = await startMailbox();

    Object.assign(process.env, { EMAIL_PORT: String(mailbox.port) });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(ThrottlerStorage)
        .useValue(unlimitedThrottling)
        .compile();
    const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });

    configureApp(app);
    await app.init();
    await app.get(DataSource).synchronize(true);
    await app.get(DataSource).runMigrations();

    return {
        app,
        client: () => new Client(app.getHttpServer()),
        close: async () => {
            await app.get<Queue>(getQueueToken(emailQueueName)).obliterate({ force: true });
            await app.close();
            await mailbox.close();
        },
        mailbox,
        reset: () => emptyTables(app.get(DataSource))
    };
}
