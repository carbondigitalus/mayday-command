// Custom Modules
import { createServices } from './services';

/** Runs once before the suites: a new test database and bucket. */
export default async function globalSetup(): Promise<void> {
    await createServices();
}
