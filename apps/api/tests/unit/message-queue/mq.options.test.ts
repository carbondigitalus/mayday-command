// NPM Modules
import { ConfigService } from '@nestjs/config';

// Custom Modules
import { emailQueueName, failedJobRetentionMS, getQueueRootOptions } from 'src/message-queue/mq.options';

describe('getQueueRootOptions', () => {
    const connectionValues = { DB_QUEUE_HOST: 'redis.local', DB_QUEUE_PASSWORD: 'secret', DB_QUEUE_PORT: 6379 };

    it('builds the Redis connection from the DB_QUEUE_* settings', () => {
        const options = getQueueRootOptions(new ConfigService(connectionValues));

        expect(options.connection).toEqual({ host: 'redis.local', password: 'secret', port: 6379 });
    });

    it('uses the configured prefix so this process gets its own queue namespace', () => {
        const options = getQueueRootOptions(new ConfigService({ ...connectionValues, DB_QUEUE_PREFIX: 'jared' }));

        expect(options.prefix).toBe('jared');
    });

    it('leaves the prefix unset (BullMQ default) when DB_QUEUE_PREFIX is missing', () => {
        const options = getQueueRootOptions(new ConfigService(connectionValues));

        expect(options.prefix).toBeUndefined();
    });

    it('treats an empty DB_QUEUE_PREFIX as unset instead of a real, empty prefix', () => {
        const options = getQueueRootOptions(new ConfigService({ ...connectionValues, DB_QUEUE_PREFIX: '' }));

        expect(options.prefix).toBeUndefined();
    });
});

describe('emailQueueName', () => {
    it("names the email queue 'email'", () => {
        expect(emailQueueName).toBe('email');
    });
});

describe('failedJobRetentionMS', () => {
    it('keeps failed jobs for 7 days', () => {
        expect(failedJobRetentionMS).toBe(7 * 24 * 60 * 60 * 1000);
    });
});
