// Custom Modules
import { mailPort, portalURL } from './constants';
import { applyEnvironment } from '../../../../api/tests/integration/support/environment';

/** Settings for this run's own services, database, queue and bucket, so it can run beside the API's integration tests
 * without sharing anything. They replace whatever the shell sets, which may be meant for those tests. Everything else
 * comes from the API tests' defaults. */
export function applyPortalEnvironment(): void {
    Object.assign(process.env, {
        DB_PORT: '55433',
        DB_QUEUE_PORT: '56380',
        DB_QUEUE_PREFIX: 'mayday-portal-test',
        DB_TABLE: 'mayday_portal_test',
        EMAIL_PORT: String(mailPort),
        INTEGRATION_COMPOSE_PROJECT: 'mayday-command-portal-integration',
        PORTAL_URL: portalURL,
        STORAGE_BUCKET: 'mayday-portal-test',
        STORAGE_CONSOLE_PORT: '59011',
        STORAGE_ENDPOINT: 'http://localhost:59010',
        STORAGE_PORT: '59010'
    });
    applyEnvironment();
}
