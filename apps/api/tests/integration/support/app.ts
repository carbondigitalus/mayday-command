// NPM Modules
import { getQueueToken } from '@nestjs/bullmq';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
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
}

/** Starts the API for one suite. Its tables are dropped and made again, so the suite begins on a new install with no
 * accounts. The real email queue and worker run, and the email goes to a mail server of the suite's own.
 * @throws Error when the database, queue prefix or bucket isn't a test one. */
export default async function createIntegrationApp(): Promise<IntegrationApp> {
    assertTestEnvironment();

    const mailbox = await startMailbox();

    Object.assign(process.env, { EMAIL_PORT: String(mailbox.port) });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });

    configureApp(app);
    await app.init();
    await app.get(DataSource).synchronize(true);

    return {
        app,
        client: () => new Client(app.getHttpServer()),
        close: async () => {
            await app.get<Queue>(getQueueToken(emailQueueName)).obliterate({ force: true });
            await app.close();
            await mailbox.close();
        },
        mailbox
    };
}
