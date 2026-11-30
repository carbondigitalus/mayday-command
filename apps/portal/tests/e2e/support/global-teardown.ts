// Custom Modules
import { RunningServers, stopServers } from './servers';

export default async function globalTeardown() {
    const servers = (globalThis as { __e2eServers?: RunningServers }).__e2eServers;

    if (servers) {
        await stopServers(servers);
    }
}
