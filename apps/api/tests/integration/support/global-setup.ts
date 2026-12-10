// NPM Modules
import type { Config } from '@jest/types';

// Custom Modules
import { createServices } from './services';

/** Runs once before the suites: a new test database and bucket for each worker Jest may start. */
export default async function globalSetup({ maxWorkers }: Config.GlobalConfig): Promise<void> {
    await createServices(maxWorkers);
}
