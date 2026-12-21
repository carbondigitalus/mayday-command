// Core Modules
import { ChildProcess, spawn } from 'child_process';
import { rm } from 'fs/promises';
import { join } from 'path';

// Custom Modules
import { sitePort, siteURL } from './constants';

const siteDir = join(__dirname, '..', '..', '..');
const nextBin = require.resolve('next/dist/bin/next');
const startupTimeoutMS = 60 * 1000;

/** The build directory the run keeps to itself, removed when the run ends. */
const distDir = '.next-a11y';

/** Runs a Next command against the run's own build directory. The site needs `NEXT_PUBLIC_SITE_URL` for its page
 * addresses, so it is set here and the run never depends on a `.env*` file. */
function runNext(args: string[]): ChildProcess {
    return spawn(process.execPath, [nextBin, ...args], {
        cwd: siteDir,
        env: {
            ...process.env,
            NEXT_DIST_DIR: distDir,
            NEXT_PUBLIC_SITE_URL: siteURL,
            NEXT_TELEMETRY_DISABLED: '1',
            NODE_ENV: 'production'
        },
        stdio: ['ignore', 'pipe', 'pipe']
    });
}

/** Makes the production build, whose Content-Security-Policy is the strict one the site ships with.
 * @throws Error with what Next printed when the build fails. */
function build(): Promise<void> {
    return new Promise((resolve, reject) => {
        const child = runNext(['build']);
        let output = '';

        child.stdout?.on('data', (chunk) => (output += chunk));
        child.stderr?.on('data', (chunk) => (output += chunk));
        child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`next build failed:\n${output}`))));
    });
}

/** Waits until the site answers.
 * @throws Error when it doesn't in time. */
async function waitForSite(site: ChildProcess): Promise<void> {
    const deadline = Date.now() + startupTimeoutMS;

    while (Date.now() < deadline) {
        if (site.exitCode !== null) {
            throw new Error(`The website exited early (code ${site.exitCode}).`);
        }

        try {
            if ((await fetch(siteURL)).ok) {
                return;
            }
        } catch {
            /** Not listening yet. */
        }

        await new Promise((resolve) => setTimeout(resolve, 500));
    }

    throw new Error(`The website did not answer at ${siteURL} within ${startupTimeoutMS / 1000}s.`);
}

/** Builds the website and serves it, for the whole run.
 * @throws Error when the build fails or the site doesn't start. */
export async function startSite(): Promise<ChildProcess> {
    await build();

    const site = runNext(['start', '--port', String(sitePort)]);

    try {
        await waitForSite(site);
    } catch (error) {
        site.kill();

        throw error;
    }

    return site;
}

/** Stops the website, waits until it has gone, then removes the build directory it served. */
export async function stopSite(site: ChildProcess): Promise<void> {
    if (site.exitCode === null && site.signalCode === null) {
        await new Promise((resolve) => {
            site.once('exit', resolve);
            site.kill();
        });
    }

    await rm(join(siteDir, distDir), { force: true, maxRetries: 5, recursive: true, retryDelay: 200 });
}
