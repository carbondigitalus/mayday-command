// Custom Modules
import { RunningServers, startServers } from './servers';

/** Starts the stub API and the portal once for the whole run. */
export default async function globalSetup() {
    (globalThis as { __e2eServers?: RunningServers }).__e2eServers = await startServers();
}
