// Core Modules
import { ChildProcess, execFile, spawn } from 'child_process';
import { createServer } from 'net';
import { join } from 'path';
import { promisify } from 'util';

// Custom Modules
import { removeBuildDirectory } from '../../e2e/support/build-directory';
import { apiPort, apiURL, loginURL, portalPort, portalURL } from './constants';

const execFileAsync = promisify(execFile);

const portalDir = join(__dirname, '..', '..', '..');
const rootDir = join(portalDir, '..', '..');
const apiDir = join(rootDir, 'apps', 'api');
const startupTimeoutMS = 180 * 1000;

/** A server the run started. */
export interface Service {
    /** The last of what it printed, for saying why it failed. */
    output: () => string;
    /** The process running it. */
    process: ChildProcess;
}

/** What a run started, kept for the teardown that ends it. */
export interface RunningServers {
    api: Service;
    portal: Service;
}

/** Refuses a port that something already listens on, such as a server left over from a stopped run, which the tests
 * would otherwise talk to instead of the one they start.
 * @throws Error when the port is taken. */
function assertPortFree(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
        const probe = createServer();

        probe.once('error', () =>
            reject(new Error(`Port ${port} is already in use. Stop what is using it and run the tests again.`))
        );
        probe.listen(port, () => probe.close(() => resolve()));
    });
}

/** Compiles the API, so the tests run the code as it is now and not an older build. */
async function buildAPI(): Promise<void> {
    await execFileAsync('npm', ['run', 'build', '--workspace=@mayday-command/api'], {
        cwd: rootDir,
        maxBuffer: 10 * 1024 * 1024
    });
}

/** Starts a Node process and keeps the end of what it prints. */
function launch(args: string[], cwd: string, env: Record<string, string>): Service {
    const child = spawn(process.execPath, args, {
        cwd,
        env: { ...process.env, ...env },
        stdio: ['ignore', 'pipe', 'pipe']
    });
    let output = '';
    const keep = (chunk: Buffer) => {
        output = (output + chunk.toString()).slice(-4000);
    };

    child.stdout.on('data', keep);
    child.stderr.on('data', keep);

    return { output: () => output, process: child };
}

/** Waits until `url` answers.
 * @throws Error when the server exits or doesn't answer in time, with the end of what it printed. */
async function waitFor(name: string, service: Service, url: string): Promise<void> {
    const deadline = Date.now() + startupTimeoutMS;

    while (Date.now() < deadline) {
        if (service.process.exitCode !== null) {
            throw new Error(`${name} exited early (code ${service.process.exitCode}).\n${service.output()}`);
        }

        try {
            const response = await fetch(url);

            if (response.ok) {
                return;
            }
        } catch {
            /** Not listening yet. */
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    throw new Error(`${name} did not answer at ${url} within ${startupTimeoutMS / 1000}s.\n${service.output()}`);
}

/** Ends a server and waits until it's gone. */
function stop({ process: child }: Service): Promise<void> {
    return new Promise((resolve) => {
        if (child.exitCode !== null || child.signalCode !== null) {
            resolve();

            return;
        }

        child.once('exit', () => resolve());
        child.kill();
    });
}

/** Builds and starts the real API on the test services, then the real portal pointed at it, with a build directory of
 * its own so it never touches the one a running `start:dev` is using. If either fails, both are stopped. */
export async function startServers(): Promise<RunningServers> {
    await assertPortFree(apiPort);
    await assertPortFree(portalPort);
    await buildAPI();

    const api = launch(['-r', join(__dirname, 'unlimited-throttle.cjs'), join(apiDir, 'dist', 'main.js')], apiDir, {
        PORT: String(apiPort)
    });
    let portal: Service | undefined;

    try {
        await waitFor('The API', api, `${apiURL}/account/setup-admin`);

        portal = launch([require.resolve('next/dist/bin/next'), 'dev', '--port', String(portalPort)], portalDir, {
            NEXT_DIST_DIR: '.next-integration',
            NEXT_PUBLIC_API_URL: apiURL,
            NEXT_PUBLIC_DOMAIN_COOKIE: 'localhost',
            NEXT_PUBLIC_PORTAL_URL: portalURL,
            NEXT_TELEMETRY_DISABLED: '1'
        });

        await waitFor('The portal', portal, loginURL);
    } catch (error) {
        await Promise.all([api, portal].filter(Boolean).map(stop));

        throw error;
    }

    return { api, portal };
}

/** Stops the portal and the API, then removes the portal's build directory. */
export async function stopServers({ api, portal }: RunningServers): Promise<void> {
    await Promise.all([stop(portal), stop(api)]);
    await removeBuildDirectory('.next-integration');
}
