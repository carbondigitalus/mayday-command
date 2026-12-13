// Custom Modules
import { RunningServers, startServers } from './servers';

/** Starts the stub API and the portal once for the whole run. */
export default async function globalSetup(): Promise<void> {
    (globalThis as { __a11yServers?: RunningServers }).__a11yServers = await startServers();
}
