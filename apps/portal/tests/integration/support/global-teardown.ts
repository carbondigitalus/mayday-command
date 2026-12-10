// Custom Modules
import { applyPortalEnvironment } from './environment';
import { RunningServers, stopServers } from './servers';
import { destroyServices } from '../../../../api/tests/integration/support/services';

/** Stops the portal and the API, then removes the services and what they stored. */
export default async function globalTeardown() {
    applyPortalEnvironment();

    const servers = (globalThis as { __integrationServers?: RunningServers }).__integrationServers;

    if (servers) {
        await stopServers(servers);
    }

    await destroyServices();
}
