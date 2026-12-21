// Core Modules
import { ChildProcess, spawn } from 'child_process';
import { readdirSync } from 'fs';
import { Server } from 'http';
import { join } from 'path';

// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';
import { Driver as ChromeDriver } from 'selenium-webdriver/chrome';

// Custom Modules
import { cspAppPort, cspAppURL, cspStorageURL, cspStubAPIPort, cspStubAPIURL } from './support/constants';
import { startBrowser } from './support/browser';
import { removeBuildDirectory } from './support/build-directory';
import { stopPortal } from './support/servers';
import { startStubAPI } from './support/stub-api';

const appDir = join(__dirname, '..', '..');
const nextBin = require.resolve('next/dist/bin/next');
const cspDistDir = '.next-csp';

/** A page to open, who opens it, and where the browser ends up when that isn't the path asked for. */
interface Visit {
    endsAt?: string;
    /** The page's file under `src/pages`, without its extension. */
    page: string;
    path: string;
    /** Whether the install still has no admin, which first-run setup is for. */
    isFreshInstall?: boolean;
}

/** Every page of the portal. A new page has to be added here, which the first test checks. */
const visits: Visit[] = [
    { page: '404', path: '/no-such-page' },
    { page: 'account/index', path: '/account' },
    { page: 'account/invites', path: '/account/invites' },
    { page: 'account/notifications', path: '/account/notifications' },
    { page: 'account/security', path: '/account/security' },
    { page: 'account/settings', path: '/account/settings' },
    { endsAt: '/admin/accounts', page: 'admin/index', path: '/admin' },
    { page: 'admin/accounts/index', path: '/admin/accounts' },
    { page: 'admin/accounts/[id]', path: '/admin/accounts/account-9' },
    { page: 'admin/teams/index', path: '/admin/teams' },
    { page: 'admin/teams/create', path: '/admin/teams/create' },
    { page: 'admin/teams/[id]', path: '/admin/teams/team-1' },
    { page: 'admin/ticket-tags/index', path: '/admin/ticket-tags' },
    { page: 'admin/ticket-tags/create', path: '/admin/ticket-tags/create' },
    { page: 'admin/ticket-tags/[id]', path: '/admin/ticket-tags/ticket-tag-1' },
    { page: 'index', path: '/' },
    { page: 'invitation/accept', path: '/invitation/accept?token=invite-token' },
    { page: 'login', path: '/login' },
    { page: 'organization/index', path: '/organization' },
    { page: 'organization/[id]', path: '/organization/organization-1' },
    { page: 'password/forgot', path: '/password/forgot' },
    { page: 'password/reset', path: '/password/reset?token=reset-token' },
    { page: 'register', path: '/register' },
    { isFreshInstall: true, page: 'setup/register', path: '/setup/register' },
    { page: 'setup/verify', path: '/setup/verify?token=verify-token' },
    { page: 'ticket/index', path: '/ticket' },
    { page: 'ticket/create', path: '/ticket/create' },
    { page: 'ticket/team', path: '/ticket/team' },
    { page: 'ticket/mine', path: '/ticket/mine' },
    { page: 'ticket/[id]', path: '/ticket/ticket-1' },
    { page: 'verify/email', path: '/verify/email?token=verify-token' }
];

/** Runs a Next command against its own build directory, with the stub as the API and storage. */
function runNext(args: string[]): ChildProcess {
    return spawn(process.execPath, [nextBin, ...args], {
        cwd: appDir,
        env: {
            ...process.env,
            NEXT_DIST_DIR: cspDistDir,
            NEXT_PUBLIC_API_URL: cspStubAPIURL,
            NEXT_PUBLIC_PORTAL_URL: cspAppURL,
            NEXT_PUBLIC_STORAGE_URL: cspStorageURL,
            NEXT_TELEMETRY_DISABLED: '1',
            NODE_ENV: 'production'
        },
        stdio: ['ignore', 'pipe', 'pipe']
    });
}

/** Makes the production build, whose policy is the strict one; the dev server the other specs use is relaxed. */
function build(): Promise<void> {
    return new Promise((resolve, reject) => {
        const child = runNext(['build']);
        let output = '';

        child.stdout.on('data', (chunk) => (output += chunk));
        child.stderr.on('data', (chunk) => (output += chunk));
        child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`next build failed:\n${output}`))));
    });
}

async function waitForPortal() {
    const deadline = Date.now() + 60 * 1000;

    while (Date.now() < deadline) {
        try {
            if ((await fetch(`${cspAppURL}/login`)).ok) {
                return;
            }
        } catch {
            /** Not listening yet. */
        }

        await new Promise((resolve) => setTimeout(resolve, 500));
    }

    throw new Error(`The production portal did not answer at ${cspAppURL}.`);
}

/** Sends a change to the stub. */
function tellStub(path: string, body: object) {
    return fetch(`${cspStubAPIURL}${path}`, {
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
    });
}

describe('Content-Security-Policy (browser, production build)', () => {
    let app: ChildProcess;
    let driver: WebDriver;
    let stubAPI: Server;

    beforeAll(
        async () => {
            stubAPI = await startStubAPI(cspStubAPIPort, cspAppURL);
            await build();
            app = runNext(['start', '--port', String(cspAppPort)]);
            await waitForPortal();

            /** A platform admin, who can open every page, with a ticket and a ticket tag to show. */
            await tellStub('/__role', { role: 'platform:admin' });
            await tellStub('/ticket', { body: '**Hello**', subject: 'Printer' });
            await tellStub('/ticket-tag', { label: 'Urgent' });

            driver = await startBrowser();

            if (!(driver instanceof ChromeDriver)) {
                throw new Error('This spec needs Chrome, to listen for violations before a page runs.');
            }

            await driver.sendDevToolsCommand('Page.addScriptToEvaluateOnNewDocument', {
                source: `window.__violations = [];
                    addEventListener('securitypolicyviolation', (event) =>
                        window.__violations.push(event.effectiveDirective + ' ' + (event.blockedURI || 'inline'))
                    );`
            });
        },
        5 * 60 * 1000
    );

    afterAll(async () => {
        await driver?.quit();
        if (app) {
            await stopPortal(app);
        }

        await new Promise((resolve) => stubAPI.close(resolve));
        await removeBuildDirectory(cspDistDir);
    });

    /** Starts the portal again. It remembers once it has seen an admin, so a page for a fresh install, which the stub
     * has to be telling it about before this runs, needs a portal that starts with none. */
    async function restartPortal() {
        await new Promise((resolve) => {
            app.once('exit', resolve);
            app.kill();
        });

        app = runNext(['start', '--port', String(cspAppPort)]);
        await waitForPortal();
    }

    /** Opens a page and waits until its scripts have run (the app removes the splash screen once they have) and its
     * data has had time to load. */
    async function open(path: string) {
        await driver.get(`${cspAppURL}${path}`);
        await driver.wait(async () => (await driver.findElements(By.id('ssr-splash'))).length === 0, 20 * 1000);
        await driver.sleep(1000);
    }

    const violations = () => driver.executeScript<string[]>('return window.__violations');

    it('visits every page the portal has', () => {
        const pages = readdirSync(join(appDir, 'src', 'pages'), { recursive: true, withFileTypes: false })
            .map(String)
            .filter((file) => file.endsWith('.tsx') && !file.startsWith('_'))
            .map((file) => file.replace(/\.tsx$/, ''));

        expect(visits.map(({ page }) => page).sort()).toEqual(pages.sort());
    });

    it('enforces the policy rather than only reporting', async () => {
        const { headers } = await fetch(`${cspAppURL}/login`);

        expect(headers.get('content-security-policy')).toContain("script-src 'self';");
        expect(headers.get('content-security-policy-report-only')).toBeNull();
    });

    it.each(visits)('breaks no rule on $path', async ({ endsAt, isFreshInstall, path }) => {
        await tellStub('/__admin-exists', { adminExists: !isFreshInstall });

        if (isFreshInstall) {
            await restartPortal();
        }

        await open(path);

        expect(new URL(await driver.getCurrentUrl()).pathname).toBe(endsAt ?? path.split('?')[0]);
        expect(await violations()).toEqual([]);
    });

    it('shows an uploaded logo, which redirects to storage', async () => {
        await tellStub('/__admin-exists', { adminExists: true });
        await open('/organization');

        const loaded = () =>
            driver.executeScript<boolean>(
                `return [...document.images].some(
                    (image) => image.src.includes('/asset/') && image.complete && image.naturalWidth > 0
                )`
            );

        await driver.wait(loaded, 20 * 1000);
        expect(await violations()).toEqual([]);
    });
});
