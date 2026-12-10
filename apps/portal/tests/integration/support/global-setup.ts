// Custom Modules
import { applyPortalEnvironment } from './environment';
import { RunningServers, startServers } from './servers';
import { createServices, destroyServices } from '../../../../api/tests/integration/support/services';

/** Starts PostgreSQL, Redis and storage, then the API and the portal, once for the whole run. Jest skips the teardown
 * when this fails, so a failed start removes the services itself. */
export default async function globalSetup() {
    applyPortalEnvironment();
    await createServices();

    try {
        (globalThis as { __integrationServers?: RunningServers }).__integrationServers = await startServers();
    } catch (error) {
        await destroyServices().catch(() => undefined);

        throw error;
    }
}
