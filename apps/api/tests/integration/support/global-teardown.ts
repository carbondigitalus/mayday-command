// Custom Modules
import { destroyServices } from './services';

/** Runs once after the suites: removes the test database and bucket. */
export default async function globalTeardown(): Promise<void> {
    await destroyServices();
}
