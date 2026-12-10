// Core Modules
import { execFile } from 'child_process';
import { join } from 'path';
import { promisify } from 'util';

// NPM Modules
import { CreateBucketCommand, S3Client } from '@aws-sdk/client-s3';
import { Client } from 'pg';

// Custom Modules
import { applyEnvironment, assertTestEnvironment, workerEnvironment } from './environment';

const execFileAsync = promisify(execFile);

/** The Docker Compose project the tests' services run in. It differs from the development stack's project, so the two
 * never share containers or data, and removing this one never touches the other. The portal's integration tests name
 * a project of their own in `INTEGRATION_COMPOSE_PROJECT`, so each run removes only what it started. */
const composeProject = () => process.env.INTEGRATION_COMPOSE_PROJECT ?? 'mayday-command-integration';

/** The repository's own Compose file, the same one `npm run docker:up` uses. */
const composeFile = join(__dirname, '..', '..', '..', '..', '..', 'docker-compose.yaml');

/** The reason an error gives. An `AggregateError`, which Node throws when every address of `localhost` refuses, has
 * no message of its own, so the reasons it holds are listed instead. */
function describe(error: unknown): string {
    if (error instanceof Error && 'errors' in error && Array.isArray(error.errors)) {
        return error.errors.map(describe).join('; ');
    }

    return error instanceof Error ? error.message || error.name : String(error);
}

/** Runs `docker compose` on the tests' project. The services take their ports, names and passwords from the same
 * settings the app reads, which the Compose file already supports.
 * @throws Error when Docker isn't installed or running, or the command fails. */
async function compose(...args: string[]): Promise<void> {
    try {
        await execFileAsync('docker', ['compose', '-f', composeFile, '-p', composeProject(), ...args], {
            env: process.env,
            maxBuffer: 10 * 1024 * 1024
        });
    } catch (error) {
        throw new Error(
            `The integration tests start their own PostgreSQL, Redis and storage with Docker, and "docker compose ${args.join(' ')}" failed. Docker must be installed and running. ${describe(error)}`
        );
    }
}

/** Runs `work`, and if it fails, throws an error that names the `service` and where it was looked for, with the
 * reason. Node reports a refused `localhost` connection as an `AggregateError` with an empty message, which says
 * nothing on its own. */
async function reach<T>(service: string, address: string, work: () => Promise<T>): Promise<T> {
    try {
        return await work();
    } catch (error) {
        throw new Error(`The integration tests could not use ${service} at ${address}: ${describe(error)}.`);
    }
}

/** Tries `work` once a second, up to `seconds` times, and returns its first success. A container that Docker reports
 * as started may not answer for a moment more, and only storage has no health check to wait on. */
async function untilReady<T>(work: () => Promise<T>, seconds: number): Promise<T> {
    for (let attempt = 1; ; attempt += 1) {
        try {
            return await work();
        } catch (error) {
            if (attempt >= seconds) {
                throw error;
            }

            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
}

/** Runs `work` on a connection to the server's own `postgres` database, which is where a database can be dropped and
 * created from. */
async function withAdminConnection(work: (client: Client) => Promise<void>): Promise<void> {
    const address = `${process.env.DB_HOST}:${process.env.DB_PORT}`;
    const client = new Client({
        database: 'postgres',
        host: process.env.DB_HOST,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USERNAME
    });

    await reach('PostgreSQL', address, () => client.connect());

    try {
        await reach('PostgreSQL', address, () => work(client));
    } finally {
        await client.end();
    }
}

/** Checks the settings, starts PostgreSQL, Redis and storage with Docker and waits until they're ready, then makes
 * the test database and bucket, or one of each for every one of `workerCount` Jest workers. Every table is created
 * later, when the app connects (the API's `synchronize` setting). If anything fails, the services are removed again,
 * so a failed start leaves nothing running. */
export async function createServices(workerCount = 0): Promise<void> {
    applyEnvironment();
    assertTestEnvironment();

    const names = workerCount
        ? Array.from({ length: workerCount }, (_, index) => workerEnvironment(index + 1))
        : [{ DB_TABLE: process.env.DB_TABLE, STORAGE_BUCKET: process.env.STORAGE_BUCKET }];

    await compose('up', '-d', '--wait', '--wait-timeout', '120', 'postgres', 'redis', 'rustfs');

    try {
        await withAdminConnection(async (client) => {
            for (const { DB_TABLE } of names) {
                await client.query(`DROP DATABASE IF EXISTS "${DB_TABLE}" WITH (FORCE)`);
                await client.query(`CREATE DATABASE "${DB_TABLE}"`);
            }
        });

        const storage = new S3Client({
            credentials: {
                accessKeyId: process.env.STORAGE_ACCESS_KEY_ID,
                secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY
            },
            endpoint: process.env.STORAGE_ENDPOINT,
            forcePathStyle: true,
            region: process.env.STORAGE_REGION
        });

        /** Makes the bucket, which may be left from a run that was cut short. */
        const createBucket = (bucket: string) =>
            storage.send(new CreateBucketCommand({ Bucket: bucket })).catch((error: Error) => {
                if (error.name !== 'BucketAlreadyOwnedByYou') {
                    throw error;
                }
            });

        await reach('storage', process.env.STORAGE_ENDPOINT, () =>
            untilReady(() => Promise.all(names.map(({ STORAGE_BUCKET }) => createBucket(STORAGE_BUCKET))), 30)
        ).finally(() => storage.destroy());
    } catch (error) {
        await destroyServices().catch(() => undefined);

        throw error;
    }
}

/** Removes the tests' containers and everything they stored. */
export async function destroyServices(): Promise<void> {
    applyEnvironment();
    assertTestEnvironment();

    await compose('down', '--volumes', '--remove-orphans');
}
