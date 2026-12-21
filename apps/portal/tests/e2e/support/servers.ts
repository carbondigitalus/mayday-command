// Core Modules
import { ChildProcess, spawn } from 'child_process';
import { Server } from 'http';
import { join } from 'path';

// Custom Modules
import { removeBuildDirectory } from './build-directory';
import { appPort, stubAPIURL } from './constants';
import { startStubAPI } from './stub-api';

const appDir = join(__dirname, '..', '..', '..');
const startupTimeoutMS = 180 * 1000;

/** What a run started, kept for the teardown that ends it. */
export interface RunningServers {
    app: ChildProcess;
    stubAPI: Server;
}

/** A portal dev server: the port it listens on, the build directory it keeps to itself, and the stub it talks to. */
export interface PortalOptions {
    distDir: string;
    port: number;
    stubAPIURL: string;
}

/** Waits until the portal answers. The first request also makes Next compile the login page, so the tests
 * that follow don't wait on it. */
async function waitForApp(app: ChildProcess, url: string) {
    const deadline = Date.now() + startupTimeoutMS;

    while (Date.now() < deadline) {
        if (app.exitCode !== null) {
            throw new Error(`The portal dev server exited early (code ${app.exitCode}).`);
        }

        try {
            const response = await fetch(`${url}/login`);

            if (response.ok) {
                return;
            }
        } catch {
            // not listening yet
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    throw new Error(`The portal dev server did not answer at ${url}/login within ${startupTimeoutMS / 1000}s.`);
}

/** Starts the real portal pointed at a stub, in its own build directory so it never touches the one a running
 * `start:dev` is using. The portal asks the API whether an admin exists as it starts, so the stub has to give the
 * answer a test needs before this runs. */
export async function startPortal({ distDir, port, stubAPIURL: apiURL }: PortalOptions): Promise<ChildProcess> {
    const url = `http://localhost:${port}`;

    const app = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'dev', '--port', String(port)], {
        cwd: appDir,
        env: {
            ...process.env,
            NEXT_DIST_DIR: distDir,
            NEXT_PUBLIC_API_URL: apiURL,
            NEXT_PUBLIC_PORTAL_URL: url,
            NEXT_TELEMETRY_DISABLED: '1'
        },
        stdio: 'ignore'
    });

    try {
        await waitForApp(app, url);
    } catch (error) {
        app.kill();
        throw error;
    }

    return app;
}

/** Stops a portal and waits until it has gone, so the next one can take its port. */
export async function stopPortal(app: ChildProcess): Promise<void> {
    if (app.exitCode !== null || app.signalCode !== null) {
        return;
    }

    await new Promise((resolve) => {
        app.once('exit', resolve);
        app.kill();
    });
}

/** Starts the stub API, then the portal the specs share, pointed at it. */
export async function startServers(): Promise<RunningServers> {
    const stubAPI = await startStubAPI();

    try {
        const app = await startPortal({ distDir: '.next-e2e', port: appPort, stubAPIURL });

        return { app, stubAPI };
    } catch (error) {
        stubAPI.close();
        throw error;
    }
}

/** Stops the portal and the stub, then removes the portal's build directory. */
export async function stopServers({ app, stubAPI }: RunningServers) {
    await stopPortal(app);
    await new Promise((resolve) => stubAPI.close(resolve));
    await removeBuildDirectory('.next-e2e');
}
