// Custom Modules
import { RunningServers, stopServers } from './servers';

export default async function globalTeardown(): Promise<void> {
    const servers = (globalThis as { __a11yServers?: RunningServers }).__a11yServers;

    if (servers) {
        await stopServers(servers);
    }
}
