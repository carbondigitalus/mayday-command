// NPM Modules
import { Client } from 'pg';

// Custom Modules
import { assertTestEnvironment } from '../../../../api/tests/integration/support/environment';

/** Runs `work` on a connection to the test database, for the few things a spec needs that no route offers. It
 * refuses any database that isn't plainly a test one. */
async function withDatabase(work: (client: Client) => Promise<void>): Promise<void> {
    assertTestEnvironment();

    const client = new Client({
        database: process.env.DB_TABLE,
        host: process.env.DB_HOST,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USERNAME
    });

    await client.connect();

    try {
        await work(client);
    } finally {
        await client.end();
    }
}

/** Makes the account's last 2FA check older than `MFA_REVALIDATION_DAYS`, so its next login is asked for a code. The
 * API has no route for this: time has to pass. */
export async function lapseTwoFactor(email: string): Promise<void> {
    const lapsedDays = Number(process.env.MFA_REVALIDATION_DAYS) + 1;
    const validatedAt = new Date(Date.now() - lapsedDays * 24 * 60 * 60 * 1000);

    await withDatabase(async (client) => {
        await client.query('UPDATE account SET "lastMFAValidatedAt" = $1 WHERE email = $2', [validatedAt, email]);
    });
}

/** Empties the test database's tables, so a test starts on a new install with no accounts. The tables themselves stay,
 * since the running API made them when it started. Two are left as they are: `audit_event`, which refuses truncation by
 * design, and `migrations`, which records that the API's migrations have run. */
export async function resetDatabase(): Promise<void> {
    await withDatabase(async (client) => {
        const { rows } = await client.query<{ tablename: string }>(
            "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename NOT IN ('audit_event', 'migrations')"
        );

        if (rows.length) {
            const tables = rows.map(({ tablename }) => `"${tablename}"`).join(', ');

            await client.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`);
        }
    });
}
