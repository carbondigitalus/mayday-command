// Core Modules
import { ChildProcess } from 'child_process';

// Custom Modules
import { stopSite } from './servers';

/** Stops the website the setup started. */
export default function globalTeardown(): void {
    const site = (globalThis as { __a11ySite?: ChildProcess }).__a11ySite;

    if (site) {
        stopSite(site);
    }
}
