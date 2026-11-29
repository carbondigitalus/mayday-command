// NPM Modules
import { ConfigService } from '@nestjs/config';

/** The name of the queue transactional emails go through. Every producer, the worker and the admin routes use it, so
 * they always meet on the same queue. */
export const emailQueueName = 'email';

/** How long a failed email job is kept, so staff can retry it: 7 days. Failed jobs hold the email's data, including
 * codes and reset, verification and invitation tokens, so they mustn't be kept indefinitely; every code and link in
 * one has expired well before this. */
export const failedJobRetentionMS = 7 * 24 * 60 * 60 * 1000;

/**
 * Root BullMQ options shared by every queue and worker in the API.
 *
 * `DB_QUEUE_PREFIX` namespaces every Redis key BullMQ creates
 * (`<prefix>:<queue>:*`), so two processes that share one Redis server but use
 * different prefixes never see each other's jobs. Set it in a developer's own
 * env to keep their local jobs away from a deployed worker watching the same
 * Redis. Empty or unset leaves BullMQ's default (`bull`), which is what
 * deployed environments use. An empty string would otherwise be passed through
 * as a real prefix and produce keys like `:email:wait`, so it is treated as unset.
 */
export const getQueueRootOptions = (configService: ConfigService) => ({
    connection: {
        host: configService.get<string>('DB_QUEUE_HOST'),
        password: configService.get<string>('DB_QUEUE_PASSWORD'),
        port: configService.get<number>('DB_QUEUE_PORT')
    },
    prefix: configService.get<string>('DB_QUEUE_PREFIX') || undefined
});
