// Core Modules
import { rm } from 'fs/promises';
import { join } from 'path';

const appDir = join(__dirname, '..', '..', '..');

/** Removes a build directory a test run made, such as `.next-e2e`, once the server using it has stopped. Only the
 * `.next-` ones the runs make are removed, never the `.next` that `start:dev` and `build` use.
 * @throws Error when the name isn't one of the runs'. */
export async function removeBuildDirectory(distDir: string): Promise<void> {
    if (!distDir.startsWith('.next-')) {
        throw new Error(`${distDir} isn't a build directory a test run makes, so it was not removed.`);
    }

    await rm(join(appDir, distDir), { force: true, maxRetries: 5, recursive: true, retryDelay: 200 });
}
