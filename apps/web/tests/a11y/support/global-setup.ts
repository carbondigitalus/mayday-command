// Core Modules
import { ChildProcess } from 'child_process';

// Custom Modules
import { startSite } from './servers';

/** Builds and starts the website once for the whole run, and keeps it for the teardown. */
export default async function globalSetup(): Promise<void> {
    (globalThis as { __a11ySite?: ChildProcess }).__a11ySite = await startSite();
}
