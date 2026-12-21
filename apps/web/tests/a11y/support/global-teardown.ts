// Core Modules
import { ChildProcess } from 'child_process';

// Custom Modules
import { stopSite } from './servers';

/** Stops the website the setup started, and removes its build directory. */
export default async function globalTeardown(): Promise<void> {
    const site = (globalThis as { __a11ySite?: ChildProcess }).__a11ySite;

    if (site) {
        await stopSite(site);
    }
}
