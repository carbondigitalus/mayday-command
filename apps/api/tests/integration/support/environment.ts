/** The settings the integration tests run with when the shell doesn't set them. They name the services in
 * `docker-compose.yaml`, which the tests start themselves, on ports of their own so a running development stack is
 * never in the way, with a database, queue prefix and bucket of their own. Real `.env*` files are never read, because
 * `NODE_ENV` is `test`. */
const defaults: Record<string, string> = {
    COOKIE_DOMAIN: 'localhost',
    COOKIE_NAME: 'mayday-integration-session',
    DB_HOST: 'localhost',
    DB_PASSWORD: 'postgres',
    DB_PORT: '55432',
    DB_QUEUE_HOST: 'localhost',
    DB_QUEUE_PASSWORD: 'redis',
    DB_QUEUE_PORT: '56379',
    DB_QUEUE_PREFIX: 'mayday-test',
    DB_SSL: 'false',
    DB_TABLE: 'mayday_test',
    DB_USERNAME: 'postgres',
    EMAIL_FROM: 'Mayday Command',
    EMAIL_FROM_ADDRESS: 'support@example.com',
    EMAIL_HOST: '127.0.0.1',
    EMAIL_PASSWORD: 'integration',
    EMAIL_PORT: '2525',
    EMAIL_USERNAME: 'integration',
    JWT_ENCRYPTION_KEY: 'integration-encryption-key',
    JWT_TOKEN_ACCESS_EXPIRES_IN: '1h',
    JWT_TOKEN_ACCESS_SECRET: 'integration-access-secret',
    JWT_TOKEN_EMAIL_VERIFY_EXPIRES_IN: '1h',
    JWT_TOKEN_EMAIL_VERIFY_SECRET: 'integration-email-verify-secret',
    JWT_TOKEN_INVITATION_SECRET: 'integration-invitation-secret',
    JWT_TOKEN_MFA_CHALLENGE_EXPIRES_IN: '15m',
    JWT_TOKEN_MFA_CHALLENGE_SECRET: 'integration-mfa-challenge-secret',
    JWT_TOKEN_PASSWORD_RESET_EXPIRES_IN: '15m',
    JWT_TOKEN_PASSWORD_RESET_SECRET: 'integration-password-reset-secret',
    MFA_REVALIDATION_DAYS: '30',
    PORTAL_URL: 'http://localhost:3000',
    STORAGE_ACCESS_KEY_ID: 'rustfsadmin',
    STORAGE_BUCKET: 'mayday-test',
    STORAGE_CONSOLE_PORT: '59001',
    STORAGE_PORT: '59000',
    STORAGE_REGION: 'us-east-1',
    STORAGE_SECRET_ACCESS_KEY: 'rustfsadmin'
};

/** The names one Jest worker keeps to itself, so suites running side by side never empty each other's database, queue
 * or bucket. The worker's number goes in front of the test ending: `mayday_test` becomes `mayday_2_test`. */
export function workerEnvironment(workerID: number | string) {
    return {
        DB_QUEUE_PREFIX: process.env.DB_QUEUE_PREFIX.replace(/-test$/, `-${workerID}-test`),
        DB_TABLE: process.env.DB_TABLE.replace(/_test$/, `_${workerID}_test`),
        STORAGE_BUCKET: process.env.STORAGE_BUCKET.replace(/-test$/, `-${workerID}-test`)
    };
}

/** Fills in every setting the shell hasn't set. A value the shell does set wins, such as a different port when the
 * default one is taken; {@link assertTestEnvironment} still has to approve the names. */
export function applyEnvironment(): void {
    Object.entries(defaults).forEach(([name, value]) => {
        process.env[name] ??= value;
    });
    process.env.STORAGE_ENDPOINT ??= `http://localhost:${process.env.STORAGE_PORT}`;
}

/** Refuses to go on unless the database, queue prefix and bucket are ones made for the tests. The tests drop and
 * recreate every table and empty the queue and the bucket, so a name that isn't plainly a test one (`..._test`,
 * `...-test`) could be somebody's real data. */
export function assertTestEnvironment(): void {
    const problems = [
        /^[a-z0-9_]+_test$/.test(process.env.DB_TABLE)
            ? ''
            : `DB_TABLE must end in "_test", not "${process.env.DB_TABLE}"`,
        /^[a-z0-9-]+-test$/.test(process.env.DB_QUEUE_PREFIX)
            ? ''
            : `DB_QUEUE_PREFIX must end in "-test", not "${process.env.DB_QUEUE_PREFIX}"`,
        /^[a-z0-9-]+-test$/.test(process.env.STORAGE_BUCKET)
            ? ''
            : `STORAGE_BUCKET must end in "-test", not "${process.env.STORAGE_BUCKET}"`
    ].filter(Boolean);

    if (problems.length) {
        throw new Error(
            `The integration tests drop and empty what they use, so they only run against test names: ${problems.join('; ')}.`
        );
    }
}
