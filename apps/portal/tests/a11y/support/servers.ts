// Core Modules
import { ChildProcess, spawn } from 'child_process';
import { Server } from 'http';
import { join } from 'path';

// Custom Modules
import { removeBuildDirectory } from '../../e2e/support/build-directory';
import { stopPortal } from '../../e2e/support/servers';
import { startStubAPI } from '../../e2e/support/stub-api';
import { endpointsFor } from './constants';

const appDir = join(__dirname, '..', '..', '..');
const startupTimeoutMS = 180 * 1000;

/** What one worker's set of servers started, kept for the teardown that ends it. */
export interface WorkerServers {
    app: ChildProcess;
    appDistDir: string;
    freshApp: ChildProcess;
    freshAppDistDir: string;
    freshStubAPI: Server;
    stubAPI: Server;
}

/** What a run started: one set of servers for each worker. */
export type RunningServers = WorkerServers[];

/** A portal dev server: where it listens, the build directory it keeps to itself, and the stub it talks to. */
interface PortalOptions {
    apiURL: string;
    distDir: string;
    port: number;
}

/** Waits until the portal answers. The first request also makes Next compile the login page. */
async function waitForApp(app: ChildProcess, url: string): Promise<void> {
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

    throw new Error(`The portal dev server did not answer at ${url} within ${startupTimeoutMS / 1000}s.`);
}

/** Starts the real portal pointed at a stub, with a build directory of its own so it never touches the one a running
 * `start:dev` is using. The portal asks the API whether an admin exists as it starts, so the stub has to give the
 * answer the specs need before this runs. */
async function startPortal({ apiURL, distDir, port }: PortalOptions): Promise<ChildProcess> {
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

/** Starts one worker's servers: the stub API the e2e run uses, on this worker's own port, then the real portal
 * pointed at it. Then starts a second stub, which says the install has no admin, and a second portal pointed at that,
 * for the pages a fresh install shows. */
async function startWorkerServers(worker: number): Promise<WorkerServers> {
    const {
        appDistDir,
        appPort,
        appURL,
        freshAppDistDir,
        freshAppPort,
        freshAppURL,
        freshStubAPIPort,
        freshStubAPIURL,
        stubAPIPort,
        stubAPIURL
    } = endpointsFor(worker);
    const stubAPI = await startStubAPI(stubAPIPort, appURL);
    const freshStubAPI = await startStubAPI(freshStubAPIPort, freshAppURL);
    const started: ChildProcess[] = [];

    try {
        await fetch(`${freshStubAPIURL}/__admin-exists`, {
            body: JSON.stringify({ adminExists: false }),
            headers: { 'Content-Type': 'application/json' },
            method: 'POST'
        });

        const app = await startPortal({ apiURL: stubAPIURL, distDir: appDistDir, port: appPort });
        started.push(app);

        const freshApp = await startPortal({ apiURL: freshStubAPIURL, distDir: freshAppDistDir, port: freshAppPort });

        return { app, appDistDir, freshApp, freshAppDistDir, freshStubAPI, stubAPI };
    } catch (error) {
        started.forEach((app) => app.kill());
        stubAPI.close();
        freshStubAPI.close();
        throw error;
    }
}

/** Starts the servers of every worker together, `workerCount` sets in all. If one set fails, the sets that did start
 * are stopped. */
export async function startServers(workerCount: number): Promise<RunningServers> {
    const results = await Promise.allSettled(
        Array.from({ length: workerCount }, (_, index) => startWorkerServers(index + 1))
    );
    const started = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
    const failed = results.find((result) => result.status === 'rejected');

    if (failed) {
        await stopServers(started);
        throw failed.reason;
    }

    return started;
}

/** Stops every worker's servers, then removes the build directories their portals used. */
export async function stopServers(servers: RunningServers): Promise<void> {
    await Promise.all(
        servers.map(async ({ app, appDistDir, freshApp, freshAppDistDir, freshStubAPI, stubAPI }) => {
            await Promise.all([stopPortal(app), stopPortal(freshApp)]);
            await Promise.all([stubAPI, freshStubAPI].map((server) => new Promise((resolve) => server.close(resolve))));
            await Promise.all([appDistDir, freshAppDistDir].map(removeBuildDirectory));
        })
    );
}
