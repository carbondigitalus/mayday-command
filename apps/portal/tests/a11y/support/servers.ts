// Core Modules
import { ChildProcess, spawn } from 'child_process';
import { Server } from 'http';
import { join } from 'path';

// Custom Modules
import { startStubAPI } from '../../e2e/support/stub-api';
import { appPort, appURL, stubAPIPort, stubAPIURL } from './constants';

const appDir = join(__dirname, '..', '..', '..');
const startupTimeoutMS = 180 * 1000;

/** What a run started, kept for the teardown that ends it. */
export interface RunningServers {
    app: ChildProcess;
    stubAPI: Server;
}

/** Waits until the portal answers. The first request also makes Next compile the login page. */
async function waitForApp(app: ChildProcess): Promise<void> {
    const deadline = Date.now() + startupTimeoutMS;

    while (Date.now() < deadline) {
        if (app.exitCode !== null) {
            throw new Error(`The portal dev server exited early (code ${app.exitCode}).`);
        }

        try {
            const response = await fetch(`${appURL}/login`);

            if (response.ok) {
                return;
            }
        } catch {
            // not listening yet
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    throw new Error(`The portal dev server did not answer at ${appURL} within ${startupTimeoutMS / 1000}s.`);
}

/** Starts the stub API the e2e run uses, on this run's own port, then the real portal pointed at it. The portal has
 * its own build directory, so it never touches the one a running `start:dev` is using. */
export async function startServers(): Promise<RunningServers> {
    const stubAPI = await startStubAPI(stubAPIPort, appURL);

    const app = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'dev', '--port', String(appPort)], {
        cwd: appDir,
        env: {
            ...process.env,
            NEXT_DIST_DIR: '.next-a11y',
            NEXT_PUBLIC_API_URL: stubAPIURL,
            NEXT_PUBLIC_PORTAL_URL: appURL,
            NEXT_TELEMETRY_DISABLED: '1'
        },
        stdio: 'ignore'
    });

    try {
        await waitForApp(app);
    } catch (error) {
        app.kill();
        stubAPI.close();
        throw error;
    }

    return { app, stubAPI };
}

export async function stopServers({ app, stubAPI }: RunningServers): Promise<void> {
    app.kill();
    await new Promise((resolve) => stubAPI.close(resolve));
}
