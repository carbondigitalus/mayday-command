// Custom Modules
import { RunningServers, startServers } from './servers';

/** Starts a stub API and a portal for each worker, once for the whole run. Jest passes how many workers it will use. */
export default async function globalSetup({ maxWorkers }: { maxWorkers: number }): Promise<void> {
    (globalThis as { __a11yServers?: RunningServers }).__a11yServers = await startServers(maxWorkers);
}
