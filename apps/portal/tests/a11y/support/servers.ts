// Core Modules
import { ChildProcess, spawn } from 'child_process';
import { Server } from 'http';
import { join } from 'path';

// Custom Modules
import { startStubAPI } from '../../e2e/support/stub-api';
import {
    appPort,
    appURL,
    freshAppPort,
    freshAppURL,
    freshStubAPIPort,
    freshStubAPIURL,
    stubAPIPort,
    stubAPIURL
} from './constants';

const appDir = join(__dirname, '..', '..', '..');
const startupTimeoutMS = 180 * 1000;

/** What a run started, kept for the teardown that ends it. */
export interface RunningServers {
    app: ChildProcess;
    freshApp: ChildProcess;
    freshStubAPI: Server;
    stubAPI: Server;
}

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

/** Starts the stub API the e2e run uses, on this run's own port, then the real portal pointed at it. Then starts a
 * second stub, which says the install has no admin, and a second portal pointed at that, for the pages a fresh
 * install shows. */
export async function startServers(): Promise<RunningServers> {
    const stubAPI = await startStubAPI(stubAPIPort, appURL);
    const freshStubAPI = await startStubAPI(freshStubAPIPort, freshAppURL);
    const started: ChildProcess[] = [];

    try {
        await fetch(`${freshStubAPIURL}/__admin-exists`, {
            body: JSON.stringify({ adminExists: false }),
            headers: { 'Content-Type': 'application/json' },
            method: 'POST'
        });

        const app = await startPortal({ apiURL: stubAPIURL, distDir: '.next-a11y', port: appPort });
        started.push(app);

        const freshApp = await startPortal({ apiURL: freshStubAPIURL, distDir: '.next-setup', port: freshAppPort });

        return { app, freshApp, freshStubAPI, stubAPI };
    } catch (error) {
        started.forEach((app) => app.kill());
        stubAPI.close();
        freshStubAPI.close();
        throw error;
    }
}

export async function stopServers({ app, freshApp, freshStubAPI, stubAPI }: RunningServers): Promise<void> {
    app.kill();
    freshApp.kill();
    await Promise.all([stubAPI, freshStubAPI].map((server) => new Promise((resolve) => server.close(resolve))));
}
